<template>
  <div id="app">
    <header>
      <h1>HomePageEditor DEMO</h1>
      <nav>
        <ul>
          <li><router-link to="/">Home</router-link></li>
          <li><router-link to="/profile">Profile</router-link></li>
        </ul>
      </nav>
    </header>
    <main>
      <router-view></router-view>  <!-- 用于动态加载路由组件 -->
    </main>
  </div>
</template>

<script>
export default {
  name: 'App',
};
</script>

<style scoped>
#app {
  font-family: 'Arial', sans-serif;
  text-align: center;
}

header {
  background-color: #282c34;
  color: white;
  padding: 20px;
}

nav ul {
  display: flex;
  justify-content: center;
  list-style-type: none;
}

nav li {
  margin: 0 15px;
}

main {
  padding: 20px;
}
</style>
