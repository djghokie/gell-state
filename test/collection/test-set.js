const assert = require('assert');
const _ = require('lodash');

const State = require('../../state');

const collections = require('../../collection');
const materialize = require('../../materialize');

describe('set state', function() {

	describe('top level', function() {
		it('empty', function() {
			const set_ = collections.set();

			const set$ = set_.snapshot();

			assert(_.isArray(set$));
		})

		it('single primitive value', function() {
			const set_ = collections.set(100);

			const set$ = set_.snapshot();

			assert(_.isArray(set$));
			assert.strictEqual(set$.length, 1);
			assert.strictEqual(set$[0], 100);
		})

		it('multiple primitive values', function() {
			const set_ = collections.set(100, 50);

			const set$ = set_.snapshot();

			assert(_.isArray(set$));
			assert.strictEqual(set$.length, 2);
			assert.strictEqual(set$[0], 100);
			assert.strictEqual(set$[1], 50);
		})
	})

	describe('State elements', function() {
		it('two items', function() {
			const array_ = collections.array();
			array_.push(materialize.all({ name: 'count', value: 50 }));
			array_.push(materialize.all({ name: 'foo', value: "bar" }));
	
			const array$ = array_.snapshot();
	
			assert(_.isArray(array$));
			assert.strictEqual(array$.length, 2);
			assert.strictEqual(array$[0].name, "count");
			assert.strictEqual(array$[0].value, 50);
			assert.strictEqual(array$[1].name, "foo");
			assert.strictEqual(array$[1].value, "bar");
		})
	})

	describe('as attribute', function() {
		let state_;

		beforeEach(function() {
			state_ = new State();
		})

		it('empty', function() {
			state_.set('items', new Set());

			const state$ = state_.snapshot();

			assert(_.isArray(state$.items));
		})

		it('single State value', function() {
			const metric_ = materialize.all({ name: 'count', value: 50 });

			state_.set('items', new Set([metric_]));

			const state$ = state_.snapshot();

			assert(_.isArray(state$.items));
			assert.strictEqual(state$.items.length, 1);
			assert.deepStrictEqual(state$.items[0], { name: "count", value: 50 });
		})
	})

})
