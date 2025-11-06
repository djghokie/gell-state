const assert = require('assert');
const _ = require('lodash');

const collections = require('../../collection');

describe('map state', function() {

	describe('top level', function() {
		it('empty', function() {
			const map_ = collections.map();

			const map$ = map_.snapshot();

			assert(_.isArray(map$));
		})

		it('single primitive entry', function() {
			const map_ = collections.map(["foo", 'bar']);

			const map$ = map_.snapshot();

			assert(_.isArray(map$));
			assert.strictEqual(map$.length, 1);
			assert.strictEqual(map$[0][0], 'foo');
			assert.strictEqual(map$[0][1], 'bar');
		})

		it('with added value', function() {
			const map_ = collections.map(["foo", 'bar']);
			map_.set("gello", "world!");

			const map$ = map_.snapshot();

			assert(_.isArray(map$));
			assert.strictEqual(map$.length, 2);
			assert.strictEqual(map$[0][0], 'foo');
			assert.strictEqual(map$[0][1], 'bar');
			assert.strictEqual(map$[1][0], 'gello');
			assert.strictEqual(map$[1][1], 'world!');
		})
	})

})
