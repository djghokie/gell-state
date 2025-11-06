const State = require('./state');

/**
 * NOTE: dummy State is used here to re-use iterable logic in State._attributeValue
 * 	- could potentially replace if Attribute is implemented
 * 		- this would wrap attributes (name, value, actor values)
 * 		- new Attribute("collection", it)
 * 
 * @param {*} it 
 * @param {*} actor 
 * @returns 
 */
function snapshotIterable(it, actor) {
	const dummy_ = new State();
	dummy_.set("collection", it);

	return dummy_.snapshotAttribute("collection", actor);
}

/**
 * Create top level collection States
 * 
 * WIP: decision was made not to modify prototypes
 */
const collections = {

	array: (...el) => {
		const array_ = [...el];

		array_.snapshot = actor => snapshotIterable(array_, actor);

		return array_;
	},

	set: (...el) => {
		const set_ = new Set(el);

		set_.snapshot = actor => snapshotIterable(set_, actor);

		return set_;
	},

	/**
	 * Creates a Map State
	 * 
	 * WIP: does not handle snapshot of values currently
	 * 	- unclear what the use case is here
	 * 	- in theory "values" projection could handle this
	 * 
	 * @param  {...any} el 
	 * @returns 
	 */
	map: (...el) => {
		const map_ = new Map(el);

		map_.snapshot = actor => snapshotIterable(map_, actor);

		return map_;
	}

}

module.exports = collections;