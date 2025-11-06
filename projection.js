const State = require('./state');

const ACTOR_SOURCE = '__source';

/**
 * Implements a "projection" of a source State
 * 	- helper methods are included for common use cases
 */
module.exports = class Projection extends State {

	constructor(source_=new State()) {
		super();

		this.source_ = source_;
	}

	/**
	 * Aliases an attribute defined by the source State
	 * 
	 * WIP: may be desirabled to return undefined for attributes not defined by source State
	 * 
	 * @param {*} sourceName 
	 * @param {*} name 
	 */
	alias(sourceName, name) {
		this.set(name, actor => this.source_.snapshotAttribute(sourceName, actor));
	}

	reflect(...names) {
		names.forEach(name => this.set(name, actor => this.source_.snapshotAttribute(name, actor)));
	}

	/**
	 * WIP: would be similar to reflect, but only project attribute for specific actors
	 * 
	 * @param {*} sourceName 
	 * @param  {...any} actors 
	 */
	restrict(sourceName, ...actors) {

	}

	/**
	 * Similar to State.set, but binds source state to derivation function
	 * 
	 * @param {*} name 
	 * @param {*} f 
	 * @param {*} actor 
	 * @returns 
	 */
	project(name, f, actor) {
		return this.set(name, f, actor, this.source_);
	}

	map(sourceName, f, name) {
		this.set(name || sourceName, actor => {
			return f(this.source_.snapshotAttribute(sourceName, actor));
		})
	}

	/**
	 * WIP: like map, but with multple attributes
	 * 
	 * DEFECT: sourceName is not defined
	 * 
	 * @param {*} sourceAttributes 
	 * @param {*} f 
	 */
	reduce(name, f, ...sourceAttributes) {
		this.set(name || sourceName, actor => {
			const source$ = this.source_.snapshotPartial(sourceAttributes, actor);

			return f(source$);
		})
	}

	snapshot(actor) {
		if (actor === ACTOR_SOURCE) return this.source_.snapshot();

		return super.snapshot(actor);
	}

}
