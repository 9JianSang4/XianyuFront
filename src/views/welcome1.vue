<template>
  <div class="welcome-container">
    <h1>欢迎来到咸鱼电子商城用户界面</h1>
    <p>请选择左侧菜单以开始操作</p>
  </div>
</template>

<script>
export default {
  name: "Welcome",
};
</script>

<style scoped>
.welcome-container {
  margin:60px 0px 100px 123px;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  text-align: center;
  background-image: url("../images/123.jpg");
  background-size: cover;
  background-position: center;
  color: #fff;
}

.welcome-container::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5); /* 调整这里的 alpha 值来控制暗度 */
  z-index: 1;
}

h1 {
  font-size: 2rem;
  color: #fff;
  z-index: 2;
}

p {
  font-size: 1.2rem;
  color: #fff;
  z-index: 2;
}
</style>
