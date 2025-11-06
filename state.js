/**
 * Map like data structure representing some entity in the domain.  Provides additional
 * capabilities beyond a simple Map data structure:
 * 
 *      - ability to produce a "snapshot" (graph) from the perspective of an "actor" in the domain
 * 
 */

function isUndefined(val) {
    return val === undefined;
}

function isFunction(f) {
    return typeof f === "function";
}

class State {
	
	_internal = new Map();

	_actorState = new Map();
	
	get _state() {
		return this._internal;
	}
	
	/**
	 * Gets the value of the named attribute, from the perspective of an actor if supplied
	 * 
	 * Supports derived values, invoking the attributes derivation function; note that this returns
	 * the raw value from the function, not a snapshot of the attribute; use snapshotPartial in
	 * that case
	 * 
	 * @param {*} name 
	 * @param {*} actor 
	 */
	get(name, actor) {
		var val = this._internal.get(name);

		if (isFunction(val)) return val(actor, this);

	    if (actor) {
	        var m = this._actorState.get(actor);
	        
	        if (!m) return undefined;
	        
	        return m.get(name);
	    }
	    
		return val;
	}
	
	/**
	 * Sets the value of the name attribute
	 * 
	 * Value may be a function, which derives the value based on some logic
	 * 		(actor, this) => {...}
	 * 
	 * 1.18.0
	 * 	- now allows a fourth argument, which is used to bind the argument to this, making it
	 * 		available to the derivation function during snapshot; this is currently only used by
	 * 		Projection.project; by default, derivation functions will be bound to this State
	 * 
	 * @param {*} name 
	 * @param {*} value 
	 * @param {*} actor 
	 * @param {*} this_
	 * @returns 
	 */
	set(name, value, actor, this_=this) {
		const bound = isFunction(value) ? value.bind(this_) : value;

        if (actor) {
            var m = this._actorState.get(actor);
            
            if (!m) {
                m = new Map();
                this._actorState.set(actor, m);
            }
            
            return m.set(name, bound);
        }
        
		this._internal.set(name, bound);
	}
	
	/**
	 * Derive a named attribute from existing attributes.  Binds "this" to the supplied function.
	 * 
	 * Dependent attributes can be optionally specified, resulting in the following behavior on
	 * snapshot of this attribute
	 * 	- snapshot of each dependent taken, optionally from an actor's perspective
	 * 	- values passed as map to specified function
	 * 
	 * NOTE: experimental as of v1.18.0
	 * 
	 * Potential changes/improvements
	 * 	- this implementation doesn't support defining for specific actor
	 * 
	 * @param {*} name 
	 * @param {*} f 
	 * @param  {...any} dependents 
	 */
	derive(name, f, ...dependents) {
		const bound = f.bind(this);

		if (dependents.length > 0) {
			return this.set(name, actor => {
				const vals = this.snapshotPartial(dependents, actor);

				return bound(vals);
			});
		}
		
		return this.set(name, bound);
	}

    remove(name, actor) {
        if (actor) {
			let m = this._actorState.get(actor);

			if (m) return m.delete(name);

            return;
        }
        
        return this._internal.delete(name);
	}

	clear(actor) {
		if (actor) this._actorState.clear();
		else this._internal.clear();
	}

	/**
	 * Returns an array of all set attributes in this State, optionally from the perspective of the
	 * supplied actor
	 * 
	 * @param {*} actor 
	 */
	attributes(actor) {
		let attr = [];
		let actorState;

		if (actor) {
			actorState = this._actorState.get(actor);
			if (actorState) attr = Array.from(actorState.keys());
		}
		
		for (let key of this._internal.keys()) {
			if (actorState && actorState.has(key)) continue;
			
			attr.push(key);
		}

		return attr;
	}
	
	/**
	 * Returns a function that will return an attribute value on invocation; useful for derived
	 * attributes
	 * 
	 * NOTE: this is experimental (and not tested); implemented because get() no longer returns
	 * derivation functions, which may be needed in some cases
	 * 
	 * @param {*} name 
	 * @param {*} actor 
	 */
	lift(name) {
		var val = this._internal.get(name);

		if (isFunction(val)) return val;

		return actor => this.get(name, actor);
	}

	/**
	 * Snapshot the specified attribute, optionally from the perspective of an actor
	 * 
	 * Like snapshotPartial, but for a single attribute
	 * 
	 * @param {*} name 
	 * @param {*} actor 
	 * @returns 
	 */
	snapshotAttribute(name, actor) {
		if (actor) {
			let actorState = this._actorState.get(actor);
			if (actorState) {
				let val = this._attributeValue(actorState.get(name), actor);

				if (!isUndefined(val)) return val;
			}
		}

		return this._attributeValue(this._internal.get(name), actor);
	}
    
	snapshotPartial(attributes, actor) {
		let s = {};

		if (actor) {
			let actorState = this._actorState.get(actor);
			if (actorState) {
				attributes.forEach(key => {
					let val = this._attributeValue(actorState.get(key), actor);

					if (!isUndefined(val)) s[key] = val;
				})
			}
		}

		attributes.forEach(key => {
			if (s[key]) return;

			let val = this._attributeValue(this._internal.get(key), actor);

			if (!isUndefined(val)) s[key] = val;
		})

		return s;
	}

	/**
	 * Returns a snapshot of this State, optionally from the perspective of an actor in the system
	 * 
	 * notes re async snapshots: it's left up to the caller to resolve any promise based
	 * attributes; however, this could lead to a graph of objects with promises for some values;
	 * that in turn would require a recursive approach if the whole graph is needed; for this case,
	 * use snapshot-asap functions
	 * 
	 * @param {*} actor 
	 * @returns 
	 */
	snapshot(actor) {
		/**
		 * NOTE: might be some more efficient ways to do this; maybe revisit later
		 */
		let keys = [];
		let actorState;
		
		if (actor) {
			actorState = this._actorState.get(actor);
			if (actorState) keys = Array.from(actorState.keys());
		}

		for (var key of this._internal.keys()) {
			if (actorState && actorState.has(key)) continue;

			keys.push(key);
		}

		return this.snapshotPartial(keys, actor);
	}

	/**
	 * DEFECT: snapshotting Buffer attributes modifies the return value incorrectly
	 * 
	 * @param {*} attr 
	 * @param {*} actor 
	 * @returns 
	 */
	_attributeValue(attr, actor) {
		if (isUndefined(attr) || attr === null) return;

		if (isFunction(attr)) {
			let derived = attr(actor, this);

			return this._attributeValue(derived, actor);
		}

		// supports promise based attribute values
		if (attr.then) return attr.then(v => this._attributeValue(v, actor));

		if (typeof attr[Symbol.iterator] === 'function' && typeof attr !== 'string') {
			const el$ = [];

			for (const el of attr) el$.push(this._attributeValue(el, actor));

			return el$;
		}

		return isFunction(attr.snapshot) ? attr.snapshot(actor) : attr;
	}

    $() {
        return this.snapshot(...arguments);
    }

    $attr() {
        return this.snapshotAttribute(...arguments);
    }

    $part() {
        return this.snapshotPartial(...arguments);
    }

}

module.exports = State