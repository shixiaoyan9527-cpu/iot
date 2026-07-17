import type { App } from 'vue'
import FullPage from './FullPage.vue'
import ProSearch from './ProSearch.vue'

export default {
    install(app: App) {
        app.component('FullPage', FullPage)
        app.component('ProSearch', ProSearch)
    }
}
