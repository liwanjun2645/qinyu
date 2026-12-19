import {createApp} from 'vue'
import './style.css'
import App from './App.vue'
import Share from './Share.vue'
import './island.css'

const sharePage = new URLSearchParams(location.search).get('share')==='1'
createApp(sharePage ? Share : App).mount('#app')
