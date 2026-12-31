# Vue.js
This chapter is about [Vue.js](https://vuejs.org/), the single-page application framework used for Asterics AAC.

1. [General](04_vuejs.md#general)
1. [Component structure](04_vuejs.md#component-structure)
1. [Used components](04_vuejs.md#used-components)

[Back to Overview](README.md)

## General
In Asterics AAC [Vue.js](https://vuejs.org/) is used in order to manage views and it's elements in components and to create all kinds of interactivity in the UI. In Vue.js components can be organized in single `.vue` files, containing the HTML, Javascript and CSS needed for this component. These files are called single-file-components (SFC). These are the files and folders that are important regarding the usage of Vue.js:

* **[src/vue-components](https://github.com/asterics/Asterics-AAC/tree/master/src/vue-components)**: contains all Vue.js single-file components (`.vue` files)
* **[index.html](https://github.com/asterics/Asterics-AAC/blob/master/index.html)**: contains the HTML for the main Vue wrapper component consisting of the navigation sidebar and a placeholder for the currently show view
* **[src/js/vue/mainVue.js](https://github.com/asterics/Asterics-AAC/blob/master/src/js/vue/mainVue.js)**: Javascript part for the main Vue component in `index.html`
* **[src/js/vue/vuePluginManager.js](https://github.com/asterics/Asterics-AAC/blob/master/src/js/vue/vuePluginManager.js)**: defines custom Vue directives and filters that can be used globally, e.g. a [translate filter](07_i18n.md#vuejs-filter).

## Component structure
The main Vue wrapper component is defined in [index.html](https://github.com/asterics/Asterics-AAC/blob/master/index.html) and [mainVue.js](https://github.com/asterics/Asterics-AAC/blob/master/src/js/vue/mainVue.js). This line in `index.html` is a placeholder for the currently shown view of the application:
```
<component v-if="component" v-bind:is="component" v-bind="properties" :key="componentKey"></component>
```

The method [MainVue.setViewComponent()](https://github.com/asterics/Asterics-AAC/blob/master/src/js/vue/mainVue.js) is used in order to change the currently shown view. This method is primarily used by [router.js](https://github.com/asterics/Asterics-AAC/blob/master/src/js/router.js) which chooses the correct view based on the current [URL hash](https://en.wikipedia.org/wiki/Fragment_identifier) in the address. For instance `https://grid.asterics.eu/#grids` has the hash `#grids` and therefore will render the [manage grids](../documentation_user/02_navigation.md#manage-grids-view) component which is defined in file [manageGridsView.vue](https://github.com/asterics/Asterics-AAC/blob/master/src/vue-components/views/manageGridsView.vue).

Figure 1 highlights the Vue.js components that are used for the main view:

![](./img/main.png)
*Fig. 1: Vue component structure of the main view, red part (right) is replaced depending on the current navigation*

## Used components
The used Vue components can be found in the folder [src/vue-components](https://github.com/asterics/Asterics-AAC/tree/master/src/vue-components) which contains the following folders:
* **components**: generic components that can be used in various places across the application, for instance:
    * **accordion.vue**: accordion component showing some collapsable content
    * **headerIcon.vue**: component used in the header of different views which shows a hamburger menu and the Asterics AAC logo
    * **inputEventList.vue**: subcomponent for input options, see folder `vue-components/modals/input`.
    * **media-list.vue**: a generic list of media elements, used for web-radios and podcasts
    * **nav-tabs.vue**: a generic component for navigation tabs, used in modal for editing elements, in settings, in the Matrix messenger modal and in "User-Konto verwalten" (styles: `.ui-tabs` in `app/css/ui.css`)
    * **notificationBar.vue**: notification bubble at the bottom right, used for app notifications
    * **userStatus.vue**: current user and sync state at the bottom of the sidebar (in `index.html`). Props: `current-user`, `is-local-user`, `sync-state`
    * **searchBar.vue**: generic search bar, used in various places
    * **ui-button.vue**: button in the style of `app/css/ui.css`, e.g. `<ui-button variant="secondary" small>`. Props: `variant` (`primary` default, `secondary`, `danger`), `small`, `icon-only`, `type` (default `button`)
    * **ui-input.vue**: text/password input in the style of `app/css/ui.css`, supports `v-model` (incl. `.trim`); all other attributes and events are passed to the `<input>`
    * **ui-separator.vue**: thin horizontal line to separate sections, e.g. above the user status in the sidebar. Spacing is set by the parent
    * **ui-tag.vue**: small rounded label in the style of `app/css/ui.css`, e.g. `<ui-tag variant="success">Active</ui-tag>`. Props: `variant` (`neutral` default, `success`, `danger`), `icon` (optional icon class, e.g. `fas fa-user-slash`)
    * **ui-checkbox.vue**: checkbox with label in the style of `app/css/ui.css`, supports Boolean `v-model` and Array `v-model` (with `:val` prop for multi-select). Content is provided via the default slot
    * **ui-hint.vue**: small hint text below form fields or sections, e.g. `<ui-hint icon="fas fa-info-circle">Hint text</ui-hint>`. Props: `icon` (optional icon class)
    * **ui-modal.vue**: generic dialog in the style of `app/css/ui.css`
    * **ui-card.vue**: card with round icon, title, content (default slot) and buttons at the bottom (slot `actions`). Props: `title`, `icon`, `icon-variant` (`neutral` default, `primary`, `light`), `icon-badge` (small second icon, e.g. `fas fa-plus`), `actions-align` (`start`, `center`, `end` default), `selectable` (whole card clickable and keyboard accessible, emits `select`), `selected`
* **grid-display**: components that use components of library `vue-css-grid-layout` for the context of Asterics AAC:
  * **appGridDisplay.vue**: component representing a whole grid containing several elements
  * **appGridElement.vue**: component representing a generic single grid element
  * **grid-elements**: folder containing components for all types of elements, e.g. normal elements, collect elements, live elements, etc. Also see [Element types in "Terms"](../documentation_user/01_terms.md#grid-element).
* **grid-layout**: components of library `vue-css-grid-layout`, see [last chapter about Grid layout](./03_grid.md)
* **modals**: contains all kinds of modals (popup dialogs), for instance:
    * **editElement.vue**: modal for editing a grid element. The files `editElement[TAB].vue` are subcomponents for the tabs in the edit modal, e.g. `editElementActions.vue`.
    * **addMultipleModal.vue**: modal for importing multiple new grid elements at once, used in [edit view](../documentation_user/06_editing-grid.md)
    * **importDictionaryModal.vue**: modal for importing new words to a dictionary, see chapter [Dictionaries](../documentation_user/10_dictionaries.md#add-words) in user documentation
    * **input**: folder for all modals about input options, see chapter [Input Options](../documentation_user/09_input-options.md) in user documentation
* **views**: contains different views which are rendered into the component placeholder described in [component structure](04_vuejs.md#component-structure):
    * **aboutView.vue**: view containing general information about Asterics AAC
    * **accountView.vue**: "Manage user account" view (see [Manage user account](../documentation_user/04_navigation-overview.md#manage-user-account)) with the tabs `user/accountChangeUser.vue` (log in / change / log out user, see [Users view](../documentation_user/04_navigation-overview.md#users)), `user/accountCreateUser.vue` (create an [online](../documentation_user/03_basic_setup.md#online-users) or [offline](../documentation_user/03_basic_setup.md#offline-users) user) and `user/accountUserSettings.vue` (user settings: account info and permanently deleting the logged in user, see [User settings view](../documentation_user/04_navigation-overview.md#user-settings))
    * **dictionariesView.vue**: see [Manage dictionaries view](../documentation_user/10_dictionaries.md)
    * **gridEditView.vue**: see [Edit view](../documentation_user/06_editing-grid.md)
    * **gridView.vue**: see [Main view](../documentation_user/04_navigation-overview.md)
    * **manageGridsView.vue**: see [Manage grids view](../documentation_user/05_editing-grid-set.md)
    * **welcomeView.vue**: see [](../documentation_user/03_basic_setup.md#welcome-view)
    
For general information about the structure and usage of Vue.js components, see the official documentation, for instance [Component Basics](https://vuejs.org/v2/guide/components.html).

[&#x2190; Previous Chapter](03_grid.md) [Next Chapter &#x2192;](05_datamodel.md)

[Back to Overview](README.md)



