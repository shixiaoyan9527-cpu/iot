<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAppStore } from '@/stores/app'
import {
  ApiOutlined, BellOutlined, GlobalOutlined, UserOutlined,
  PlusOutlined, CheckOutlined, QrcodeOutlined,
  FileTextOutlined, LogoutOutlined, DownOutlined,
} from '@ant-design/icons-vue'
import { Button, Typography, Space, Modal, Input, Row, Col, Card, Avatar, Badge, Tooltip } from 'ant-design-vue'
import { useClickOutside } from '@/hooks/useClickOutside'

const router = useRouter()
const store = useAppStore()

const showModal = ref(false)
const newName = ref('')
const newDesc = ref('')

function handleCreate() {
  if (!newName.value.trim()) return
  store.createProject(newName.value.trim(), newDesc.value.trim())
  newName.value = ''; newDesc.value = ''; showModal.value = false
}

function enterProject(p: any) {
  store.enterProject(p)
  router.push('/devices')
}

function openSystem() {
  store.navigate('system')
  router.push('/system')
}

function doLogout() {
  store.logout()
  router.push('/login')
}

const ownedProjects = computed(() => store.projects.filter(p => p.owned))
const joinedProjects = computed(() => store.projects.filter(p => !p.owned))

// 下拉面板
const showUserMenu = ref(false)
const showLangMenu = ref(false)
const showQrMenu = ref(false)
const userMenuRef = ref<HTMLElement | null>(null)
const langMenuRef = ref<HTMLElement | null>(null)
const qrMenuRef = ref<HTMLElement | null>(null)
useClickOutside(userMenuRef, () => showUserMenu.value = false)
useClickOutside(langMenuRef, () => showLangMenu.value = false)
useClickOutside(qrMenuRef, () => showQrMenu.value = false)
watch(showUserMenu, v => { if (v) { showLangMenu.value = false; showQrMenu.value = false } })
watch(showLangMenu, v => { if (v) { showUserMenu.value = false; showQrMenu.value = false } })
watch(showQrMenu, v => { if (v) { showUserMenu.value = false; showLangMenu.value = false } })

const lang = ref<'zh'|'en'>('zh')

// 拖拽排序
const dragIndex = ref<number | null>(null)
function onDragStart(idx: number) { dragIndex.value = idx }
function onDragOver(e: DragEvent) { e.preventDefault() }
function onDrop(idx: number) {
  if (dragIndex.value === null || dragIndex.value === idx) return
  const list = [...store.projects]
  const ownedList = ownedProjects.value
  const [item] = list.splice(list.findIndex(p => p.id === ownedList[dragIndex.value!].id), 1)
  const targetIdx = list.findIndex(p => p.id === ownedList[idx].id)
  list.splice(targetIdx, 0, item)
  store.projects = list
  dragIndex.value = null
}

// ---------- 统一下拉样式 ----------
const dropdownPanelStyle = 'position: absolute; top: 100%; margin-top: 4px; right: 0; background: #fff; border-radius: 8px; box-shadow: 0 6px 16px rgba(0,0,0,.12); padding: 4px 0; z-index: 1050;'
const dropdownItemStyle = 'padding: 8px 16px; cursor: pointer; font-size: 14px; display: flex; align-items: center; white-space: nowrap;'
const dropdownItemHover = 'padding: 8px 16px; cursor: pointer; font-size: 14px; display: flex; align-items: center; white-space: nowrap;'
</script>

<template>
  <div style="min-height: 100vh; background: #fff; display: flex; flex-direction: column;">
    <header style="height: 56px; background: #fff; border-bottom: 1px solid #f0f0f0; display: flex; align-items: center; padding: 0 20px; flex-shrink: 0; box-shadow: 0 1px 2px rgba(0,0,0,.03);">
      <Space :size="12" style="flex: 1;">
        <div style="width: 36px; height: 36px; background: #1677ff; border-radius: 8px; display: flex; align-items: center; justify-content: center;">
          <ApiOutlined style="font-size: 20px; color: #fff;" />
        </div>
        <span style="font-size: 18px; font-weight: 700; color: #1677ff;">星纵物联AIOT平台</span>
      </Space>
      <!-- 仅超级管理员可见：全局系统管理 tab -->
      <nav v-if="store.isSuperAdmin" style="display: flex; height: 100%; align-items: center; padding: 0 8px;">
        <a style="padding: 0 20px; height: 100%; display: flex; align-items: center; font-size: 15px; font-weight: 500; border-bottom: 2px solid #1677ff; color: #1677ff; cursor: pointer;"
          @click="router.push('/system')">系统管理</a>
      </nav>
      <Space :size="24">
        <!-- 移动端 -->
        <span style="font-size: 15px; color: #595959; cursor: pointer;" @click="showQrMenu = true">移动端</span>
        <div v-if="showQrMenu" class="dropdown-overlay" @click.self="showQrMenu = false">
          <div :style="dropdownPanelStyle" style="padding: 16px; text-align: center; min-width: 200px;">
            <div style="font-size: 14px; font-weight: 500; margin-bottom: 8px;">扫码下载 App</div>
            <div style="width: 120px; height: 120px; background: #f5f5f5; margin: 0 auto 12px; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #8c8c8c; font-size: 12px;">二维码占位</div>
            <div style="font-size: 14px; font-weight: 500; margin-bottom: 8px;">微信小程序</div>
            <div style="width: 120px; height: 120px; background: #f5f5f5; margin: 0 auto; border-radius: 4px; display: flex; align-items: center; justify-content: center; color: #8c8c8c; font-size: 12px;">二维码占位</div>
          </div>
        </div>

        <!-- 语言切换 -->
        <div ref="langMenuRef" style="position: relative;">
          <Space :size="4" style="cursor: pointer; font-size: 15px; color: #595959;" @click="showLangMenu = !showLangMenu">
            <GlobalOutlined /><span>{{ lang === 'zh' ? '中文' : 'English' }}</span><DownOutlined style="font-size: 10px; color: #8c8c8c;" />
          </Space>
          <div v-if="showLangMenu" :style="dropdownPanelStyle">
            <div :style="dropdownItemStyle" style="color: #1677ff;" @click="lang='zh'; showLangMenu = false">中文 <CheckOutlined style="margin-left: 16px;" /></div>
            <div :style="dropdownItemStyle" @click="lang='en'; showLangMenu = false">English <CheckOutlined v-if="lang==='en'" style="margin-left: 16px; color: #1677ff;" /></div>
          </div>
        </div>

        <!-- 头像下拉菜单 -->
        <div ref="userMenuRef" style="position: relative;">
          <Space :size="6" style="cursor: pointer;" @click="showUserMenu = !showUserMenu">
            <Avatar :size="30" style="background: #1677ff;"><template #icon><UserOutlined /></template></Avatar>
            <span style="font-size: 15px; color: #595959;">游客</span><DownOutlined style="font-size: 10px; color: #8c8c8c;" />
          </Space>
          <div v-if="showUserMenu" :style="dropdownPanelStyle" style="min-width: 180px;">
            <div style="padding: 10px 16px; border-bottom: 1px solid #f0f0f0; white-space: nowrap;">
              <div style="font-size: 14px; font-weight: 600;">游客</div>
              <div style="font-size: 12px; color: #8c8c8c;">guest@iotplatform.com</div>
            </div>
            <div :style="dropdownItemStyle" style="color: #262626;" @click="router.push('/personal-center'); showUserMenu = false"><UserOutlined style="margin-right: 8px;" />个人中心</div>
            <div :style="dropdownItemStyle" style="color: #262626;" @click="showUserMenu = false"><FileTextOutlined style="margin-right: 8px;" />文档中心</div>
            <div style="border-top: 1px solid #f0f0f0;" :style="dropdownItemStyle" @click="doLogout()"><LogoutOutlined style="margin-right: 8px;" />退出登录</div>
          </div>
        </div>
      </Space>
    </header>

    <main style="flex: 1; padding: 16px 24px 24px; max-width: 1500px; width: 100%; margin: 0 auto;">
      <div style="margin-bottom: 48px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <Typography.Title :level="4" style="margin: 0;">我创建的项目</Typography.Title>
          <Tooltip title="拖拽卡片进行排序"><Button>排序</Button></Tooltip>
        </div>
        <Row :gutter="[16, 16]">
          <Col :xs="12" :sm="8" :lg="6">
            <Card hoverable @click="showModal = true" style="border: 1px dashed #e8e8e8; min-height: 148px; cursor: pointer;">
              <div style="text-align: center; padding: 16px 0;">
                <div style="width: 48px; height: 48px; border-radius: 50%; border: 2px dashed #91caff; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 12px;">
                  <PlusOutlined style="font-size: 20px; color: #1677ff;" />
                </div>
                <div style="font-size: 15px; color: #1677ff;">点击此处创建项目</div>
              </div>
            </Card>
          </Col>
          <Col v-for="(p, idx) in ownedProjects" :key="p.id" :xs="12" :sm="8" :lg="6">
            <Card hoverable @click="enterProject(p)" style="min-height: 148px; cursor: pointer; position: relative; overflow: hidden;"
              :draggable="true"
              @dragstart="onDragStart(idx)"
              @dragover="onDragOver"
              @drop="onDrop(idx)"
            >
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px;">
                <Typography.Text strong style="font-size: 16px;">{{ p.name }}</Typography.Text>
                <Typography.Text type="secondary" style="font-size: 12px; font-family: monospace;">{{ p.key }}</Typography.Text>
              </div>
              <Row style="margin-bottom: 16px;">
                <Col span="12" style="text-align: center; border-right: 1px solid #f0f0f0;">
                  <div style="font-size: 28px; font-weight: 600; line-height: 1;">{{ p.deviceCount }}</div>
                  <div style="font-size: 13px; color: #8c8c8c;">设备</div>
                </Col>
                <Col span="12" style="text-align: center;">
                  <div style="font-size: 28px; font-weight: 600; line-height: 1;">{{ p.memberCount }}</div>
                  <div style="font-size: 13px; color: #8c8c8c;">成员</div>
                </Col>
              </Row>
              <div class="card-enter-btn">进入项目</div>
            </Card>
          </Col>
        </Row>
      </div>

      <div v-if="joinedProjects.length > 0">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <Typography.Title :level="4" style="margin: 0;">我加入的项目</Typography.Title>
        </div>
        <Row :gutter="[16, 16]">
          <Col v-for="p in joinedProjects" :key="p.id" :xs="12" :sm="8" :lg="6">
            <Card hoverable @click="enterProject(p)" style="min-height: 148px; cursor: pointer; position: relative; overflow: hidden;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px;">
                <Typography.Text strong style="font-size: 16px;">{{ p.name }}</Typography.Text>
                <Typography.Text type="secondary" style="font-size: 12px; font-family: monospace;">{{ p.key }}</Typography.Text>
              </div>
              <Row style="margin-bottom: 16px;">
                <Col span="12" style="text-align: center; border-right: 1px solid #f0f0f0;">
                  <div style="font-size: 28px; font-weight: 600; line-height: 1;">{{ p.deviceCount }}</div>
                  <div style="font-size: 13px; color: #8c8c8c;">设备</div>
                </Col>
                <Col span="12" style="text-align: center;">
                  <div style="font-size: 28px; font-weight: 600; line-height: 1;">{{ p.memberCount }}</div>
                  <div style="font-size: 13px; color: #8c8c8c;">成员</div>
                </Col>
              </Row>
              <div class="card-enter-btn">进入项目</div>
            </Card>
          </Col>
        </Row>
      </div>
    </main>

    <!-- 创建项目弹窗 -->
    <Modal v-model:open="showModal" title="创建项目" :width="460" @ok="handleCreate" @cancel="showModal=false; newName=''; newDesc=''" okText="创建" cancelText="取消"
      :ok-button-props="{ disabled: !newName.trim() }">
      <Space direction="vertical" :size="16" style="width: 100%;">
        <div>
          <Typography.Text style="display: block; margin-bottom: 6px; font-size: 15px;">项目名称 <span style="color: #ff4d4f;">*</span></Typography.Text>
          <Input v-model:value="newName" size="large" placeholder="请输入项目名称" />
        </div>
        <div>
          <Typography.Text style="display: block; margin-bottom: 6px; font-size: 15px;">项目描述</Typography.Text>
          <Input.TextArea v-model:value="newDesc" :rows="3" placeholder="请输入项目描述（选填）" />
        </div>
      </Space>
    </Modal>

    <!-- 全局背景蒙层（二维码用） -->
    <Teleport to="body">
      <div v-if="showQrMenu" style="position: fixed; inset: 0; z-index: 1049;" @click="showQrMenu = false"></div>
    </Teleport>
  </div>
</template>

<style scoped>
.card-enter-btn {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: #1677ff;
  color: #fff;
  text-align: center;
  padding: 8px 0;
  font-size: 14px;
  transform: translateY(100%);
  transition: transform 0.2s ease;
}
.ant-card:hover .card-enter-btn { transform: translateY(0); }
.dropdown-overlay { position: fixed; inset: 0; z-index: 1049; }
</style>
