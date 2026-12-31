# Navigation Overview

[Back to Overview](README.md)

Once a user has been created and some grid set has been imported, Asterics AAC always opens the last used user in the "main view", which looks like Figure 1:

![main view](./img/main_en.jpg)
*Figure 1: Main view (desktop view on the left, mobile view on the right)*

The elements have this functionality:

1. Open or close the left navigation sidebar
2. **Main**: navigate to the main view (currently shown)
3. **Manage grids**: show all grids of the current user, add new ones or backup them to a file, manage the global grid. (See chapters [editing grid set](05_editing-grid-set) and [editing grid](06_editing-grid.md))
4. [**Manage Dictionaries**](10_dictionaries.md): show all saved dictionaries, edit them or add new empty ones or import existing dictionaries
5. [**Manage user account**](04_navigation-overview.md#manage-user-account): switch between saved users, log in an existing online user or create a new online or offline user
6. **Settings**: select between general settings like application language and user settings like grid content language, voice or colors. (See chapters [basic setup](03_basic_setup.md) and [editing grid set](05_editing-grid-set.md))
7. **About Asterics AAC**: Show general information, links, contact address
8. **Help**: find the Asterics AAC user manuel, the ARASAAC tutorial or video tutorials
9. [**Editing on**](04_navigation-overview.md#editing-on): edit the layout of the grid, add new elements, actions for grid elements
10. [**Input options**](09_input-options.md): Options about how to select grid elements (e.g. click, hover, scanning)
11. **Fullscreen**: hide the sidebar and the bar on the top, only showing the current grid 
12. **Lock**: lock the screen in order to prevent unintended input or changes beside using and navigating the grid 
13. **Grid**: demo grid consisting of some grid elements which are navigating to other grids if selected (possible for those which show the grey symbol in the upper right corner)
14. [**Search function**](04_navigation-overview.md#search-function) (not shown in the Figure): Search for elements in the grid set. You can also use `Ctrl + F` on the keyboard.

## Search function
Clicking on "Search" in the main view or pressing `Ctrl + F` opens a search dialog. It can also be opened in fullscreen mode by an [element navigation action](08_actions.md#navigate-to-other-grid):

![change user view](./img/search-dialog.png)
*Search dialog and search results*

These are the parts of the search dialog:
1. **search term**: text input field for the search term
2. **result image**: directly navigates to the selected element and highlights it. Keyboard shortcut for first search result: `[Enter]`
3. **result path**: navigates to the selected element step-by-step by highlighting the path beginning from the home grid. Keyboard shortcut for first search result: `[Ctrl + Enter]`


## Editing on

Clicking on Button "Editing on" (Figure 1.9) opens the edit view where a grid can be adapted, see Figure 2:

![edit view](./img/edit_en.jpg)
*Figure 2: Edit view (desktop view on the left, mobile view on the right)*

The following elements are available in the edit view:

1. Open or close the navigation sidebar
2. **Editing off**: navigate back to main view
3. **Undo**: reverts the last action
4. **Redo**: redoes the last action after reverting it
5. **More**: opens a menu with additional actions, e.g adding new elements
6. **Right-click on a grid element**: opens a menu for configuring this element (e.g. edit, delete, copy). On touchscreens open the menu with long tap on the element.

## Manage user account

The view "Manage user account" has three tabs:
- [**Users**](04_navigation-overview.md#users): switch between saved users, log in an existing online user or log out a user from this device
- [**Create user**](04_navigation-overview.md#create-user): create a new online or offline user
- [**User settings**](04_navigation-overview.md#user-settings): shows information about the currently logged in user and allows to delete it permanently, only shown while a user is logged in

The tab "Users" is opened by default.

### Users

In the tab "Users" it's possible to switch between users, log in an existing online user or log out a user from this device. These are the elements of the tab:

1. **List of saved users**:
    * **Active user**: the currently active user is recognizable by a black user symbol and the word "active" next to the username. The active user is the user whose grids and configuration are currently used and shown in all other views.
    * **Online user**: the little cloud symbol indicates an [online user](01_terms.md#user).
    * **Inactive user**: a gray user symbol indicates that the user is currently inactive, meaning that the user's grids are currently not used.
2. **Change user**: sets the user "active" and opens the user's grids. Sets all other users inactive, there is always only one active user.
3. **Logout** (unlink symbol): removes the user from the list on this device. Nothing is deleted permanently. A dialog asks for confirmation.
    * **Online user**: the grids and configuration on this device are removed. Data in the cloud and on other devices that are logged in with the same user will not be deleted. The user can be logged in again at any time with username and password.
    * **Offline user**: the grids, the data and all settings of the user (e.g. language and voice) remain on this device. To use the user again, create an offline user with the same name in [Create user](04_navigation-overview.md#create-user).
4. **Login with other user**: put in username and password of an existing online user in order to add it to the current device. An online user can't be logged in with the name of an offline user that was logged out on this device, because the offline user's data still uses this name.
5. **Remember checkbox**: if checked, the newly logged in online user will be saved to the device and listed in the list of users. If unchecked the user will only be opened temporarily and no user data will be saved on the device (recommended for logging in on foreign devices).
6. **Register now / Add offline user**: open the tab [Create user](04_navigation-overview.md#create-user) with "Online user" respectively "Offline user" selected.

To delete a user permanently, use the tab [User settings](04_navigation-overview.md#user-settings).

### Create user

In the tab "Create user" a new user is created step by step:

1. **Choose the account type**: [Online user](03_basic_setup.md#online-users) (for multiple devices, synchronized) or [Offline user](03_basic_setup.md#offline-users) (only for this device). "Online user" is selected by default.
2. **Username**: enter the username. For online users it is checked whether the username is still available.
    * **Offline user**: "Create user" creates the user and opens "Manage grids". If an offline user with this name was [logged out](04_navigation-overview.md#users) on this device before, its grids, data and settings are restored.
3. **Password** (online users only): enter the password twice and accept the privacy policy. "Create online user" registers the user and opens "Manage grids".

The step indicator at the top shows the current step. "Back" returns to the previous step.

### User settings

The tab "User settings" shows the username, the account type (local or cloud), the creation date of the user (if known), the number of grids, the content language and the voice of the currently logged in user. Content language and voice are set in [Settings > Language](03_basic_setup.md#basic-language-settings) and are saved only on the current device.

Below, the button **Delete user account** opens a dialog to delete the user permanently, together with all of its grids and data. Use with caution, this action cannot be undone.

* **Offline user**: type in the username in the dialog to confirm. The user is deleted from this device.
* **Online user**: enter the user's password in the dialog to confirm. The account is deleted in the cloud and on this device.

The tab is only shown while a user is logged in. To delete another user, first switch to it in the tab [Users](04_navigation-overview.md#users). To only remove a user from this device, use **Logout** in the tab [Users](04_navigation-overview.md#users) instead.

#### Synchronization states

Online users can have the following synchronization states which are shown at the bottom of the navigation bar:

![online user - synchronizing symbol](./img/online_user_synchronizing.jpg) **Synchronizing**: configuration is currently synchronizing with the cloud

![online user - synchronized symbol](./img/online_user_synchronized.jpg) **Synchronized**: configuration is up-to-date with the cloud storage

![online user - synchronized symbol](./img/online_user_failed.jpg) **Synchronization failed**: synchronization not possible, no internet connection

![online user - synchronized symbol](./img/online_user_paused.jpg) **Synchronization paused**: synchronization paused for a short time and will be resumed shortly

![online user - synchronized symbol](./img/online_user_onlineonly.jpg) **Online only**: user is logged in online-only, meaning that configuration is not saved on the current device. Changes still will be saved in the cloud and therefore also be synchronized to other devices where this user is logged in. Users will be logged in online-only if the "remember checkbox" is unchecked when logging in (see [users](04_navigation-overview.md#users)).

## Shortcuts

Note that for macOs `⌘` (command key) can be used instead of `Ctrl`.

These are the global keyboard shortcuts available in Asterics AAC:
* `Ctrl + Alt + Arrow Right`: change to the next stored user
* `Ctrl + Backspace`: navigate to the last grid
* `Ctrl + Pos1`: navigate to the main/home grid
* `Ctrl + F`: open dialog for searching elements

### Shortcuts in user mode
The shortcuts available in user mode (normal grid view) are listed below.

* `Ctrl + C`: copy current sentence from collection element to clipboard (as image).

### Shortcuts in edit mode
The shortcuts available in edit mode are listed below.

- `Ctrl + left mouse clicks`: select multiple elements, one after the other
- `Shift + left mouse clicks`: select multiple connected elements
- `Escape`: unselect all elements
- `Ctrl + E`: edit selected element
- `Ctrl + C`: copy selected elements to clipboard
- `Ctrl + X`: cut selected elements (copy to clipboard and delete from current grid)
- `Ctrl + V`: paste elements from clipboard. Elements are pasted at the location of the last interaction (you can click/tap to a free space before pasting). If multiple pasted elements aren't fitting at the current location, they are pasted below the existing elements.
- `Ctrl + A`: selects all elements
- `Ctrl + D`: duplicates selected elements
- `Ctrl + H`: hide / unhide selected elements
- `Ctrl + I`: create a new element
- `Ctrl + Shift + I`: create many new elements
- `Delete`: deletes selected elements
- `Ctrl + Z`: Undo
- `Ctrl + Shift + Z`: Redo

#### Layout shortcuts
- `Ctrl + ArrowUp`: move all elements up
- `Ctrl + ArrowRight`: move all elements right
- `Ctrl + ArrowDown`: move all elements down
- `Ctrl + ArrowLeft`: move all elements left

#### Transfer properties
- `Ctrl + Shift + A`: directly transfer all properties of selected element (`A` like all)
- `Ctrl + Shift + C`: directly transfer appearance properties of selected element (`C` like color)
- `Ctrl + Shift + P`: transfer custom properties of selected element (`P` like properties)
- `Escape`: cancel property transfer mode
- `Enter`: apply property transfer to selected elements

[Back to Overview](README.md)