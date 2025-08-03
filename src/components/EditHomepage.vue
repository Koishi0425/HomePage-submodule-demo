<template>
  <div>
    <h2>Edit Your Homepage</h2>
    <div v-for="(item, index) in homepageContent" :key="index">
      <input v-model="item.content" />
      <button @click="removeElement(index)">Remove</button>
    </div>
    <button @click="addElement">Add Text</button>
    <button @click="saveChanges">Save</button>
  </div>
</template>

<script>
export default {
  data() {
    return {
      homepageContent: this.$store.state.homepageContent
    };
  },
  methods: {
    addElement() {
      this.homepageContent.push({ type: 'text', content: '' });
    },
    removeElement(index) {
      this.homepageContent.splice(index, 1);
    },
    saveChanges() {
      this.$store.dispatch('updateHomepageContent', this.homepageContent);
    }
  }
};
</script>
