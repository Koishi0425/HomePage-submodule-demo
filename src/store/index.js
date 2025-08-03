import { createStore } from "vuex";

// 从 localStorage 加载初始数据（用于页面刷新后恢复）
const loadInitialData = () => {
  const savedUser = localStorage.getItem("savedUser");
  const savedHomepageContent = localStorage.getItem("homepageContent");
  return {
    user: savedUser ? JSON.parse(savedUser) : null,
    homepageContent: savedHomepageContent
      ? JSON.parse(savedHomepageContent)
      : [],
  };
};

const store = createStore({
  state() {
    // 初始化状态（优先从本地存储加载）
    const initialData = loadInitialData();
    return {
      user: initialData.user, // 当前登录用户（登录后存储）
      homepageContent: initialData.homepageContent, // 主页内容数组
      error: null, // 全局错误状态（用于提示用户）
    };
  },

  mutations: {
    // 设置当前用户（登录/登出时调用）
    setUser(state, user) {
      state.user = user;
      // 同步保存到 localStorage（仅用户信息，不保存敏感数据）
      localStorage.setItem("savedUser", user ? JSON.stringify(user) : null);
    },

    // 添加主页元素（细粒度 mutation）
    ADD_ELEMENT(state, element) {
      state.homepageContent.push(element);
    },

    // 删除主页元素（细粒度 mutation）
    REMOVE_ELEMENT(state, index) {
      state.homepageContent.splice(index, 1);
    },

    // 更新主页元素内容（细粒度 mutation）
    UPDATE_ELEMENT(state, { index, newContent }) {
      state.homepageContent[index].content = newContent;
    },

    // 批量设置主页内容（用于从后端加载或初始化）
    SET_HOMEPAGE_CONTENT(state, content) {
      state.homepageContent = content;
    },

    // 设置全局错误信息（用于提示用户）
    SET_ERROR(state, errorMessage) {
      state.error = errorMessage;
    },

    // 清除全局错误信息
    CLEAR_ERROR(state) {
      state.error = null;
    },
  },

  actions: {
    // 初始化时加载主页内容（用户登录后触发）
    async initializeHomepage({ commit, state }) {
      if (!state.user) return; // 未登录时不加载

      try {
        // 优先从后端获取最新数据
        const response = await fetch(`/api/user/homepage`, {
          headers: { Authorization: `Bearer ${state.user.token}` }, // 假设用户 token 存储在 user 对象中
        });

        if (!response.ok) throw new Error("获取主页内容失败（后端错误）");

        const data = await response.json();
        commit("SET_HOMEPAGE_CONTENT", data);
        // 同步更新本地存储（避免后端数据与本地不一致）
        localStorage.setItem("homepageContent", JSON.stringify(data));
      } catch (err) {
        // 后端失败时，尝试从本地存储加载（降级方案）
        const localData = localStorage.getItem("homepageContent");
        if (localData) {
          commit("SET_HOMEPAGE_CONTENT", JSON.parse(localData));
          console.warn("使用本地存储的主页内容:", localData);
        } else {
          commit("SET_ERROR", "无法加载主页内容，请检查网络或联系管理员");
        }
      }
    },

    // 添加新元素（前端编辑时调用）
    addElement({ commit }) {
      const newElement = {
        type: "text", // 元素类型（文本/图片等，可扩展）
        content: "", // 初始空内容
        id: Date.now(), // 唯一 ID（防止 v-for key 冲突）
      };
      commit("ADD_ELEMENT", newElement);
    },

    // 删除元素（前端编辑时调用）
    removeElement({ commit }, index) {
      commit("REMOVE_ELEMENT", index);
    },

    // 更新元素内容（前端编辑输入框变化时调用）
    updateElement({ commit }, { index, newContent }) {
      commit("UPDATE_ELEMENT", { index, newContent });
    },

    // 保存主页内容到后端（用户点击保存时调用）
    async saveHomepageContent({ commit, state, dispatch }) {
      if (!state.user) {
        commit("SET_ERROR", "请先登录后再保存");
        return;
      }

      try {
        // 发送到后端 API
        const response = await fetch(`/api/user/homepage`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${state.user.token}`,
          },
          body: JSON.stringify(state.homepageContent),
        });

        if (!response.ok) throw new Error("保存失败（后端错误）");

        // 后端保存成功后，更新本地存储（确保一致性）
        localStorage.setItem(
          "homepageContent",
          JSON.stringify(state.homepageContent)
        );
        commit("CLEAR_ERROR"); // 清除可能的旧错误
      } catch (err) {
        commit("SET_ERROR", err.message || "保存失败，请重试");
        // 可选：自动回滚到上次成功保存的状态（需额外存储历史版本）
      }
    },

    // 登出时清除本地用户数据
    logout({ commit }) {
      commit("SET_USER", null);
      localStorage.removeItem("savedUser");
      // 可选：清除主页内容（根据需求决定是否保留）
      // localStorage.removeItem('homepageContent');
    },
  },
});

export default store;
