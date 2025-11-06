const assert = require('assert');
const _ = require('lodash');

const materialize = require('../../materialize');

describe('state materialize', function() {
	describe('all', function() {
		it('returns undefined if no snapshot', function() {
			let s = materialize.all();

			assert(_.isUndefined(s));
		})

		it('handles empty state', function() {
			let s = materialize.all({});

			assert.deepStrictEqual(s.snapshot(), {});
		})

		it('handles simple attribute', function() {
			let s = materialize.all({ gello: 'world' });

			assert.deepStrictEqual(s.snapshot(), { gello: 'world' });
		})
	})
})