/**
 * Data field that selects the appropriate advancement data model if available, otherwise defaults to generic
 * `ObjectField` to prevent issues with custom advancement types that aren't currently loaded.
 *
 * @param {TypeFieldOptions} [options={}]
 * @property {TypeFieldTypeGetter} [determineType]
 * @property {TypeFieldModelGetter|object} [modelLookup]
 */
export default class TypeField extends foundry.data.fields.ObjectField {

	static get _defaults() {
		return foundry.utils.mergeObject(super._defaults, {
			determineType: null,
			modelLookup: null
		});
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/** @override */
	static recursive = true;

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/**
	 * Get the fallback defaults if no data model is found.
	 * @param {string} type - Specific type name.
	 * @returns {object}
	 */
	getDefaultsForType(type) {
		return {};
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/**
	 * Get the DataModel definition for the specified type.
	 * @param {object} value - Data being prepared for this field.
	 * @param {DataField} parent - Parent field for which this is being prepared.
	 * @returns {typeof DataModel|null} - Data model to use while initializing the field.
	 */
	getModel(value, parent) {
		const type = this.determineType?.(value, parent) ?? null;
		if ( foundry.utils.getType(this.modelLookup) === "function" ) return this.modelLookup(type) ?? null;
		return this.modelLookup?.[type] ?? null;
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/** @override */
	_cleanType(value, options, _state) {
		if ( !(typeof value === "object") ) value = {};

		const type = _state[game.system.id]?.type ?? value.type ?? _state.source?.type;
		const cls = this.getModel(value);
		if ( cls ) return cls.cleanData(value, options, _state);
		if ( options.partial ) return value;

		// Use the defined defaults
		const defaults = this.getDefaultsForType(type);
		return foundry.utils.mergeObject(defaults, value, { inplace: false });
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/** @override */
	initialize(value, model, options={}) {
		const cls = this.getModel(value, model);
		if ( cls ) return new cls(value, { parent: model, ...options });
		return foundry.utils.deepClone(value);
	}

	/* ~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~-~ */

	/** @override */
	_migrate(value, options, _state) {
		const cls = this.getModel(value, _state.modelSource);
		if ( cls ) cls.migrateDataSafe(value, options, _state);
		return value;
	}
}
