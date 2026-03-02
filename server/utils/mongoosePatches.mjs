// patches the AdminJS Mongoose adapter to prevent crashes on plain array fields
// needs to run before AdminJS is initialized
export async function applyMongoosePatches() {
  const originalModule = await import('@adminjs/mongoose')
  const Property = originalModule.Property

  if (Property && Property.prototype) {
    // prevent crash in subProperties() when the array has no sub-schema
    const originalSubProperties = Property.prototype.subProperties

    Property.prototype.subProperties = function () {
      try {
        if (
          this.mongoosePath &&
          this.mongoosePath.instance === 'Array' &&
          (!this.mongoosePath.caster || !this.mongoosePath.caster.schema)
        ) {
          console.warn('subProperties fix applied for:', this.path())
          return []
        }
        return originalSubProperties.call(this)
      } catch (e) {
        console.warn('subProperties crashed, fallback for:', this.path())
        return []
      }
    }

    // prevent crash in type() for array fields
    const originalType = Property.prototype.type

    Property.prototype.type = function () {
      try {
        return originalType.call(this)
      } catch (e) {
        if (this.mongoosePath && this.mongoosePath.instance === 'Array') {
          console.warn('type() fallback for array:', this.path())
          return 'mixed'
        }
        throw e
      }
    }

    // prevent crash in reference() for array fields
    const originalReference = Property.prototype.reference

    Property.prototype.reference = function () {
      try {
        return originalReference.call(this)
      } catch (e) {
        if (this.mongoosePath && this.mongoosePath.instance === 'Array') {
          console.warn('reference() fallback for array:', this.path())
          return null
        }
        throw e
      }
    }

    console.log('AdminJS Mongoose patches applied')
  }
}
