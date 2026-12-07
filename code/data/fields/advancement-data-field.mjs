import TypeField from "./type-field.mjs";

/**
 * Data field that automatically selects the Advancement-specific configuration or value data models.
 *
 * @param {Advancement} advancementType - Advancement class to which this field belongs.
 */
export default class AdvancementDataField extends TypeField {
	constructor(advancementType, options={}) {
		super(options);
		this.advancementType = advancementType;
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/** @override */
	getDefaultsForType(type) {
		return this.advancementType.metadata?.defaults?.[this.name] ?? {};
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/** @override */
	getModel(value, parent) {
		return this.advancementType.metadata?.dataModels?.[this.name];
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/** @override */
	toObject(value) {
		return value.toObject instanceof Function ? value.toObject(false) : foundry.utils.deepClone(value);
	}
}
