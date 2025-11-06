const assert = require('assert');
const _ = require('lodash');

const State = require('../../state');

const collections = require('../../collection');
const materialize = require('../../materialize');

describe('array state', function() {
	function createItem(index, message) {
		const item = new State();
		item.set('index', index);
		item.set('message', message);

		return item;
	}

	describe('top level', function() {
		it('empty', function() {
			const array_ = collections.array();

			const array$ = array_.snapshot();

			assert(_.isArray(array$));
		})

		it('single primitive value', function() {
			const array_ = collections.array(100);

			const array$ = array_.snapshot();

			assert(_.isArray(array$));
			assert.strictEqual(array$.length, 1);
			assert.strictEqual(array$[0], 100);
		})

		it('multiple primitive values', function() {
			const array_ = collections.array(100, 50);

			const array$ = array_.snapshot();

			assert(_.isArray(array$));
			assert.strictEqual(array$.length, 2);
			assert.strictEqual(array$[0], 100);
			assert.strictEqual(array$[1], 50);
		})

		it('allows nested', function() {
			const items = [
				[],
				[materialize.all({ message: 'gello!' })],
				materialize.all({ count: 500 }),
			];

			const array_ = collections.array(...items);

			const array$ = array_.snapshot();

			// console.debug('$$$$$$', s$);

			assert(_.isArray(array$));
			assert.strictEqual(array$.length, 3);
			assert.deepStrictEqual(array$[0], []);
			assert.deepStrictEqual(array$[1], [{ message: 'gello!' }]);
			assert.deepStrictEqual(array$[2], { count: 500 });
		})
	})

	describe('State elements', function() {
		it('two items', function() {
			const array_ = collections.array();
			array_.push(createItem(0, 'a'));
			array_.push(createItem(1, 'b'));
	
			const array$ = array_.snapshot();
	
			assert(_.isArray(array$));
			assert.strictEqual(array$.length, 2);
			assert.strictEqual(array$[0].index, 0);
			assert.strictEqual(array$[0].message, 'a');
		})
	})

	describe('as attribute', function() {
		it('two items', function() {
			const s = new State();

			s.set("items", [createItem(0, 'a'), createItem(1, 'b')]);

			const s$ = s.snapshot();

			// console.debug('$$$$$$', s$);

			assert(_.isArray(s$.items));
			assert.strictEqual(s$.items.length, 2);
			assert.strictEqual(s$.items[0].index, 0);
			assert.strictEqual(s$.items[0].message, 'a');
			assert.strictEqual(s$.items[1].index, 1);
			assert.strictEqual(s$.items[1].message, 'b');
		})

		it('works with strings', function() {
			const s = new State();

			s.set("message", 'gello world!');

			const s$ = s.snapshot();

			assert.deepStrictEqual(s$, { message: 'gello world!' });
		})

		it('allows nested', function() {
			const items = [
				[],
				[materialize.all({ message: 'gello!' })],
				materialize.all({ count: 500 }),
			];

			const s = new State();
			s.set("items", items);

			const s$ = s.snapshot();

			// console.debug('$$$$$$', s$);

			assert(_.isArray(s$.items));
			assert.strictEqual(s$.items.length, 3);
			assert.deepStrictEqual(s$.items[0], []);
			assert.deepStrictEqual(s$.items[1], [{ message: 'gello!' }]);
			assert.deepStrictEqual(s$.items[2], { count: 500 });
		})
	})
})
