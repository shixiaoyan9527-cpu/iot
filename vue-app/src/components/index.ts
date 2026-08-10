import type { App } from 'vue'
import FullPage from './FullPage.vue'
import ProSearch from './ProSearch.vue'
import GroupTreePanel from './binding/GroupTreePanel.vue'
import AddBindModal from './binding/AddBindModal.vue'
import BoundTable from './binding/BoundTable.vue'

export default {
    install(app: App) {
        app.component('FullPage', FullPage)
        app.component('ProSearch', ProSearch)
        app.component('GroupTreePanel', GroupTreePanel)
        app.component('AddBindModal', AddBindModal)
        app.component('BoundTable', BoundTable)
    }
}
