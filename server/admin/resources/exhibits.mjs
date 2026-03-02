import exhibitsModel from '../../models/exhibitsModels.mjs'
import { createNewAction } from '../actions/exhibitsNew.mjs'
import { createEditAction } from '../actions/exhibitsEdit.mjs'
import { createDeleteAction, createBulkDeleteAction } from '../actions/exhibitsDelete.mjs'

// builds the AdminJS resource config for the exhibits panel
export function createExhibitsResource(components, vuforiaAPI) {
  return {
    resource: exhibitsModel,
    options: {
      navigation: { name: 'ExhibitsList', icon: 'Archive' },

      // sort by last modified time, newest on top
      sort: {
        sortBy: 'updatedAt',
        direction: 'desc'
      },

      properties: {
        // hide the mongo id everywhere
        _id: {
          isVisible: { list: false, filter: false, show: false, edit: false }
        },

        // title field, sits at the top
        title: {
          isVisible: { list: true, filter: true, show: true, edit: true },
          isSortable: false,
          components: {
            show: components.ShowTitle,
            edit: components.EditTitle,
          },
          position: 1
        },

        // introduction text, shows right after the title
        introduction: {
          type: 'textarea',
          isVisible: { list: false, filter: false, show: true, edit: true },
          components: {
            show: components.ShowIntroduction,
            edit: components.EditIntroduction,
          },
          position: 2
        },

        // image uploader, only shows up when editing
        uploadImages: {
          isVisible: { list: false, filter: false, show: false, edit: true },
          components: {
            edit: components.UploadImage,
          },
          position: 3
        },

        // image gallery, only shows up when viewing
        images: {
          isVisible: { list: false, edit: false, show: true, filter: false },
          isArray: true,
          components: {
            show: components.ShowImages,
          },
          position: 3
        },

        // hidden field, carries image and hotspot data between client and server
        imagesData: {
          isVisible: { list: false, filter: false, show: false, edit: false },
          type: 'string',
        },

        // hidden field, tracks which image urls were removed
        deletedImageUrls: {
          isVisible: { list: false, filter: false, show: false, edit: false },
          type: 'string',
        },

        // vuforia target id, stored in the background, never shown on screen
        targetId: {
          isVisible: { list: false, filter: false, show: false, edit: false }
        },

        // marker image uploader, only shows up when editing
        uploadMarker: {
          isVisible: { list: false, filter: false, show: false, edit: true },
          isRequired: true,
          components: {
            edit: components.UploadMarker,
          },
          position: 4
        },

        // shows the current marker image when viewing
        markerImageUrl: {
          isVisible: { list: false, edit: false, show: true, filter: false },
          components: {
            show: components.ShowMarker,
          },
          position: 4
        },

        // last updated time, shows at the bottom
        updatedAt: {
          isVisible: { list: true, show: true, edit: false, filter: true },
          isSortable: true,
          components: {
            show: components.ShowUpdatedAt,
          },
          position: 5
        },

        // created time, auto-managed by mongoose timestamps, kept hidden
        createdAt: {
          isVisible: { list: false, show: false, edit: false, filter: false }
        }
      },

      actions: {
        new: createNewAction(vuforiaAPI),
        edit: createEditAction(vuforiaAPI),
        delete: createDeleteAction(vuforiaAPI),
        bulkDelete: createBulkDeleteAction(vuforiaAPI),
      },
    },
  }
}
