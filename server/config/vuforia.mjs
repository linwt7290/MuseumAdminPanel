import VuforiaAPI from '../utils/vuforiaAPI.mjs'

let vuforiaInstance = null

// creates a VuforiaAPI instance and stores it for later use
export function initializeVuforia(accessKey, secretKey) {
  vuforiaInstance = new VuforiaAPI(accessKey, secretKey)
  console.log('Vuforia API initialized')
  return vuforiaInstance
}

// returns the stored instance, throws if initializeVuforia was never called
export function getVuforiaAPI() {
  if (!vuforiaInstance) {
    throw new Error('Vuforia API not initialized. Call initializeVuforia first.')
  }
  return vuforiaInstance
}
