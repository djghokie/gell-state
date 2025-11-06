const State = require('./state');

/**
 * 
 * @param {*} snapshot 
 * @param {*} state 
 * @returns
 * @deprecated - legacy implementation 
 */
function deserialize(snapshot, state) {
	assert(state);
	assert(typeof state.set === 'function');

	Object.keys(snapshot).forEach(k => state.set(k, snapshot[k]));

	return state;
}

/**
 * Materializes a State from the supplied snapshot; resulting State will have all attributes
 * 
 * Optional exiting State will be used, overlaying the attributes
 * 
 * @param {*} s$ 
 * @param {*} _s 
 * @returns 
 */
function all(s$, _s) {
	if (!s$) return _s;

	let s = _s || new State();

	Object.keys(s$).forEach(k => s.set(k, s$[k]));

	return s;
}

module.exports = {
	all
}
