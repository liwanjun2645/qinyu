<script setup>
import {ref} from 'vue'
import {LockKeyhole,KeyRound} from 'lucide-vue-next'
import Portrait from './Portrait.vue'
import {identities} from './space'
const props=defineProps({busy:Boolean,problem:String})
const emit=defineEmits(['submit','clear'])
const create=ref(false),choice=ref(1),code=ref(''),password=ref(''),again=ref(''),issue=ref('')
function change(v){
  create.value=v
  password.value=again.value=code.value=issue.value=''
  emit('clear')
}
function submit(){
  if(props.busy)return
  issue.value=''
  if(create.value){
    if(!/^[a-f0-9]{32}$/i.test(code.value)){issue.value='请粘贴完整的 32 位邀请码。';return}
    if(password.value.length<10||!password.value.trim()){issue.value='建议用一句好记的话，至少 10 个字符。';return}
    if(password.value!==again.value){issue.value='两次密码不一样，请重新确认。';return}
  }
  emit('submit',{identity:choice.value,password:password.value,invite:create.value?code.value.toLowerCase():undefined})
}
</script>
<template>
  <section class="sheet-body signin">
    <div class="gate-art"><img src="/art/friends.svg" alt=""><div><h3>两个人的小岛</h3><p>一起留住回忆，也给彼此留一本私密日记。</p></div></div>
    <div class="gate-tabs">
      <button :disabled="busy" :aria-pressed="!create" @click="change(false)">登录</button>
      <button :disabled="busy" :aria-pressed="create" @click="change(true)">首次开通</button>
    </div>
    <form @submit.prevent="submit" class="access-form">
      <div class="pick-slot">
        <button type="button" v-for="(item,i) in identities" :key="i" :disabled="busy" :aria-pressed="choice===i+1" @click="choice=i+1;issue='';$emit('clear')">
          <Portrait :face="item.face"/><span>{{item.name}}<small>身份 {{i+1}}</small></span>
        </button>
      </div>
      <input type="text" autocomplete="username" :value="identities[choice-1].name" readonly hidden>
      <label v-if="create">一次性邀请码<input type="password" v-model.trim="code" maxlength="32" placeholder="填写所选身份的 32 位邀请码" required autocomplete="off" autocapitalize="none"></label>
      <label>{{create?'设置自己的密码':'个人密码'}}<input type="password" v-model="password" :autocomplete="create?'new-password':'current-password'" :placeholder="create?'至少 10 个字符，请勿与对方共用':'请输入密码'" required maxlength="128"></label>
      <label v-if="create">确认密码<input type="password" v-model="again" required autocomplete="new-password" placeholder="再输入一次" maxlength="128"></label>
      <div class="error" role="alert" v-if="issue||problem">{{issue||problem}}</div>
      <button class="primary" :disabled="busy"><KeyRound v-if="create" :size="18"/><LockKeyhole v-else :size="17"/>{{busy?'正在验证…':create?'开通我的空间':'进入我的空间'}}</button>
      <small>{{create?'请向小岛主人领取对应身份的邀请码。邀请码只用一次。两人的日记相互独立，数据库管理员可读取云端数据。':'只在自己的设备上登录。登录保留 30 天，音乐相册需单独连接。'}}</small>
    </form>
  </section>
</template>
