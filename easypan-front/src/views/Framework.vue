<template>
  <div class="framework" @dragenter="handleDragEnter" @dragover="handleDragOver" @drop="handleDrop" @dragleave="handleDragLeave">
    <div class="header">
      <div class="logo">
        <span class="iconfont icon-pan"></span>
        <span class="name">EasyPan</span>
      </div>
      <div class="right-panel">
        <el-popover
          :width="800"
          trigger="click"
          v-model:visible="showUploader"
          :offset="20"
          transition="none"
          :hide-after="0"
          :popper-style="{ padding: '0px' }"
        >
          <template #reference>
            <span class="iconfont icon-transfer"></span>
          </template>
          <template #default>
            <Uploader
              ref="uploaderRef"
              @uploadCallback="uploadCallbackHandler"
            ></Uploader>
          </template>
        </el-popover>

        <el-dropdown>
          <div class="user-info">
            <div class="avatar">
              <Avatar
                :userId="userInfo.userId"
                :avatar="userInfo.avatar"
                :timestamp="timestamp"
                :width="46"
              ></Avatar>
            </div>
            <span class="nick-name">{{ userInfo.nickName }}</span>
          </div>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="updateAvatar" class="message-item">
                修改头像
              </el-dropdown-item>
              <el-dropdown-item @click="updatePassword" class="message-item">
                修改密码
              </el-dropdown-item>
              <el-dropdown-item divided>
                <template #default>
                  <div class="theme-switcher">
                    <span>主题:</span>
                    <el-select
                      v-model="currentTheme"
                      placeholder="选择主题"
                      size="small"
                      class="theme-select"
                      @change="selectTheme"
                    >
                      <el-option
                        v-for="item in themeOptions"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value"
                      />
                    </el-select>
                  </div>
                </template>
              </el-dropdown-item>
              <el-dropdown-item @click="logout" class="message-item">
                退出
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>
    <div class="body">
      <div class="left-sider">
        <div class="menu-list">
          <div
            @click="jump(item)"
            :class="[
              'menu-item',
              item.menuCode == currentMenu.menuCode ? 'active' : '',
            ]"
            v-for="item in menus"
          >
            <template v-if="item.allShow || (!item.allShow && userInfo.isAdmin)">
              <div :class="['iconfont', 'icon-' + item.icon]"></div>
              <div class="text">
                {{ item.name }}
              </div>
            </template>
          </div>
        </div>
        <div class="menu-sub-list">
          <div
            @click="jump(sub)"
            :class="['menu-item-sub', currentPath == sub.path ? 'active' : '']"
            v-for="sub in currentMenu.children"
          >
            <span
              :class="['iconfont', 'icon-' + sub.icon]"
              v-if="sub.icon"
            ></span>
            <span class="text">{{ sub.name }}</span>
          </div>
          <div class="tips" v-if="currentMenu && currentMenu.tips">
            {{ currentMenu.tips }}
          </div>
          <div class="space-info">
            <div>空间使用</div>
            <div class="percent">
              <el-progress
                :percentage="
                  Math.floor(
                    (useSpaceInfo.useSpace / useSpaceInfo.totalSpace) * 10000
                  ) / 100
                "
                color="#409eff"
              />
            </div>

            <div class="space-use">
              <div class="use">
                {{ proxy.Utils.sizeToStr(useSpaceInfo.useSpace) }}/
                {{ proxy.Utils.sizeToStr(useSpaceInfo.totalSpace) }}
              </div>
              <div class="iconfont icon-refresh" @click="getUseSpace"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="body-content">
        <router-view v-slot="{ Component }">
          <component
            @addFile="addFile"
            ref="routerViewRef"
            :is="Component"
            @reload="getUseSpace"
          />
        </router-view>
      </div>
    </div>
    <!--修改头像-->
    <UpdateAvatar
      ref="updateAvatarRef"
      @updateAvatar="reloadAvatar"
    ></UpdateAvatar>
    <!--修改密码-->
    <UpdatePassword ref="updatePasswordRef"></UpdatePassword>
  </div>
</template>

<script setup>
import UpdateAvatar from "./UpdateAvatar.vue";
import UpdatePassword from "./UpdatePassword.vue";
import Uploader from "@/views/main/Uploader.vue";
import {
  ref,
  reactive,
  getCurrentInstance,
  watch,
  nextTick,
  computed,
} from "vue";
import { useRouter, useRoute } from "vue-router";
import { themes, currentTheme, switchTheme } from '@/themes'
const { proxy } = getCurrentInstance();
const router = useRouter();
const route = useRoute();

// 主题切换
const showThemeSwitcher = ref(false)
const themeOptions = Object.keys(themes).map(key => ({
  value: key,
  label: key.charAt(0).toUpperCase() + key.slice(1)
}))

const selectTheme = (theme) => {
  switchTheme(theme)
  showThemeSwitcher.value = false
}

const api = {
  getUseSpace: "/getUseSpace",
  logout: "/logout",
};

const timestamp = ref(0);
//获取用户信息
const userInfo = ref(proxy.VueCookies.get("userInfo"));
//显示上传窗口
const showUploader = ref(false);

// 拖拽提示层
const showDragTip = ref(false);

//添加文件
const uploaderRef = ref();
const addFile = (data) => {
  const { file, filePid } = data;
  showUploader.value = true;
  uploaderRef.value.addFile(file, filePid);
};

//上传文件回调
const routerViewRef = ref();
const uploadCallbackHandler = () => {
  nextTick(() => {
    routerViewRef.value.reload();
    getUseSpace();
  });
};

// 拖拽上传功能
const handleDragEnter = (e) => {
  e.preventDefault();
  e.stopPropagation();
  showDragTip.value = true;
};

const handleDragOver = (e) => {
  e.preventDefault();
  e.stopPropagation();
  // 添加拖拽样式
  e.target.classList.add('drag-over');
};

const handleDragLeave = (e) => {
  e.preventDefault();
  e.stopPropagation();
  // 移除拖拽样式
  e.target.classList.remove('drag-over');
  // 延迟隐藏提示层，防止在元素间移动时闪烁
  setTimeout(() => {
    if (!document.querySelector('.drag-over')) {
      showDragTip.value = false;
    }
  }, 100);
};

const handleDrop = (e) => {
  e.preventDefault();
  e.stopPropagation();
  // 移除拖拽样式
  e.target.classList.remove('drag-over');
  
  // 获取拖拽的文件
  const files = e.dataTransfer.files;
  if (files.length > 0) {
    // 获取当前路径中的filePid
    const pathParts = route.path.split('/');
    const filePid = pathParts[pathParts.length - 1] || '0';
    
    // 遍历所有文件并添加到上传队列
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      // 为文件生成唯一ID
      file.uid = Date.now() + i;
      // 添加文件到上传组件
      addFile({ file, filePid });
    }
  }
};

const menus = [
  {
    icon: "cloude",
    name: "首页",
    menuCode: "main",
    path: "/main/all",
    allShow: true,
    children: [
      {
        icon: "all",
        name: "全部",
        category: "all",
        path: "/main/all",
      },
      {
        icon: "video",
        name: "视频",
        category: "video",
        path: "/main/video",
      },
      {
        icon: "music",
        name: "音频",
        category: "music",
        path: "/main/music",
      },
      {
        icon: "image",
        name: "图片",
        category: "image",
        path: "/main/image",
      },
      {
        icon: "doc",
        name: "文档",
        category: "doc",
        path: "/main/doc",
      },
      {
        icon: "more",
        name: "其他",
        category: "others",
        path: "/main/others",
      },
    ],
  },
  {
    path: "/myshare",
    icon: "share",
    name: "分享",
    menuCode: "share",
    allShow: true,
    children: [
      {
        name: "分享记录",
        path: "/myshare",
      },
    ],
  },
  {
    path: "/recycle",
    icon: "del",
    name: "回收站",
    menuCode: "recycle",
    tips: "回收站为你保存10天内删除的文件",
    allShow: true,
    children: [
      {
        name: "删除的文件",
        path: "/recycle",
      },
    ],
  },
  {
    path: "/settings/fileList",
    icon: "settings",
    name: "设置",
    menuCode: "settings",
    allShow: false,
    children: [
      {
        name: "用户文件",
        path: "/settings/fileList",
      },
      {
        name: "用户管理",
        path: "/settings/userList",
      },
      {
        path: "/settings/sysSetting",
        name: "系统设置",
      },
    ],
  },
];

const jump = (data) => {
  if (!data.path || data.menuCode == currentMenu.value.menuCode) {
    return;
  }
  router.push(data.path);
};

const currentMenu = ref({});
const currentPath = ref();

const setMenu = (menuCode, path) => {
  const menu = menus.find((item) => {
    return item.menuCode === menuCode;
  });
  currentMenu.value = menu;
  currentPath.value = path;
};

watch(
  () => route,
  (newVal, oldVal) => {
    if (newVal.meta.menuCode) {
      setMenu(newVal.meta.menuCode, newVal.path);
    }
  },
  { immediate: true, deep: true }
);

//使用空间
const useSpaceInfo = ref({ useSpace: 0, totalSpace: 1 });
const getUseSpace = async () => {
  let result = await proxy.Request({
    url: api.getUseSpace,
    showLoading: false,
  });
  if (!result) {
    return;
  }
  useSpaceInfo.value = result.data;
};
getUseSpace();

//修改头像
const updateAvatarRef = ref();
const updateAvatar = () => {
  updateAvatarRef.value.show(userInfo.value);
};
const reloadAvatar = () => {
  userInfo.value = proxy.VueCookies.get("userInfo");
  timestamp.value = new Date().getTime();
};

//修改密码
const updatePasswordRef = ref();
const updatePassword = () => {
  updatePasswordRef.value.show();
};

//退出登录
const logout = () => {
  proxy.Confirm(`你确定要删除退出吗`, async () => {
    let result = await proxy.Request({
      url: api.logout,
    });
    if (!result) {
      return;
    }
    proxy.VueCookies.remove;
    router.push("/login");
  });
};
</script>

<style lang="scss" scoped>
.framework {
  height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* 拖拽样式 */
.drag-over {
  border: 2px dashed #409eff;
  border-radius: 4px;
}

/* 拖拽提示层 */
.drag-tip {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  pointer-events: none;
}

.drag-tip-content {
  background-color: white;
  padding: 40px;
  border-radius: 8px;
  text-align: center;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.3);
}

.drag-tip-content .icon-upload {
  font-size: 64px;
  color: #409eff;
  margin-bottom: 20px;
  display: block;
}

.drag-tip-content p {
  font-size: 20px;
  color: #333;
  margin: 0;
}

.header {
  box-shadow: 0 3px 10px 0 rgb(0 0 0 / 6%);
  height: 56px;
  padding-left: 24px;
  padding-right: 24px;
  position: relative;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background-color: var(--background-color);
  color: var(--text-primary);

  .logo {
    display: flex;
    align-items: center;
    .icon-pan {
      font-size: 40px;
      color: var(--primary-color);
    }
    .name {
      font-weight: bold;
      margin-left: 5px;
      font-size: 25px;
      color: var(--primary-color);
    }
  }
  .right-panel {
    display: flex;
    align-items: center;
    .icon-transfer {
      cursor: pointer;
      color: var(--text-primary);
    }
    .user-info {
      margin-right: 10px;
      display: flex;
      align-items: center;
      cursor: pointer;
      .avatar {
        margin: 0px 5px 0px 15px;
      }
      .nick-name {
        color: var(--primary-color);
      }
    }
  }
}
  
  .theme-switcher {
    display: flex;
    align-items: center;
    padding: 0 20px;
    
    .theme-select {
      margin-left: 10px;
      width: 100px;
    }
  }
}
.body {
  display: flex;
  height: calc(100vh - 56px);
  background-color: var(--background-color);
  
  .left-sider {
    border-right: 1px solid var(--border-color);
    display: flex;
    background-color: var(--sidebar-color);
    
    .menu-list {
      height: 100%;
      width: 80px;
      box-shadow: 0 3px 10px 0 rgb(0 0 0 / 6%);
      border-right: 1px solid var(--border-color);
      background-color: var(--sidebar-color);
      
      .menu-item {
        text-align: center;
        font-size: 14px;
        font-weight: bold;
        padding: 20px 0px;
        cursor: pointer;
        color: var(--menu-text-color);
        &:hover {
          background: rgba(255, 255, 255, 0.1);
        }
        .iconfont {
          font-weight: normal;
          font-size: 28px;
          display: block;
          margin-bottom: 5px;
        }
      }
      .active {
        background: var(--menu-active-background-color);
        color: var(--menu-active-text-color);
        
        .iconfont {
          color: var(--menu-active-text-color);
        }
        .text {
          color: var(--menu-active-text-color);
        }
      }
    }
    
    .menu-sub-list {
      width: 200px;
      padding: 20px 10px 0px;
      position: relative;
      background-color: var(--sidebar-color);
      color: var(--menu-text-color);
      
      .menu-item-sub {
        text-align: left;
        line-height: 40px;
        border-radius: 5px;
        cursor: pointer;
        padding: 0 15px;
        &:hover {
          background: rgba(255, 255, 255, 0.1);
        }
        .iconfont {
          font-size: 14px;
          margin-right: 10px;
        }
        .text {
          font-size: 13px;
        }
      }
      .active {
        background: var(--menu-active-background-color);
        color: var(--menu-active-text-color);
        
        .iconfont {
          color: var(--menu-active-text-color);
        }
        .text {
          color: var(--menu-active-text-color);
        }
      }

      .tips {
        margin-top: 10px;
        color: var(--text-placeholder);
        font-size: 13px;
        padding: 0 15px;
      }

      .space-info {
        position: absolute;
        bottom: 10px;
        width: 100%;
        padding: 0px 15px;
        
        .percent {
          padding-right: 10px;
        }
        
        .space-use {
          margin-top: 5px;
          color: var(--text-placeholder);
          display: flex;
          justify-content: space-between;
          
          .use {
            flex: 1;
          }
          
          .iconfont {
            cursor: pointer;
            margin-right: 20px;
            color: var(--primary-color);
          }
        }
      }
    }
  }
  
  .body-content {
    flex: 1;
    width: 0;
    padding: 20px;
    overflow-y: auto;
    background-color: var(--background-color);
    color: var(--text-primary);
  }
}
</style>