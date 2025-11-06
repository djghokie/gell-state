import assert from 'node:assert';
import Projection from '../projection.js';
import State from '../state.js';

describe('projection', function() {
	let source_, projection_;

	beforeEach(function() {
		source_ = new State();
		source_.set('a', 100);
		source_.set('b', 200);
	})
	
	describe('empty', function() {
		beforeEach(function() {
			projection_ = new Projection();
		})
		
		it('constructs correctly', function() {
			assert(projection_);
		});
		
		it('returns correct snapshot', function() {
			var s = projection_.snapshot();
			
			assert.deepStrictEqual(s, {});
		});
	})

	describe('__source actor', function() {
		beforeEach(function() {
			projection_ = new Projection(source_);
		})
		
		it('snapshots correctly', function() {
			const source$ = projection_.snapshot('__source');

			assert.deepStrictEqual(source$, { a: 100, b: 200 });
		})
	})

	describe('alias', function() {
		beforeEach(function() {
			projection_ = new Projection(source_);
		})
		
		it('snapshots correctly', function() {
			projection_.alias('a', 'c');

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { c: 100 });
		})

		it('snapshots correctly for actor', function() {
			source_.set('b', 300, 'foo');

			projection_.alias('b', 'c');

			const projection$ = projection_.snapshot('foo');

			assert.deepStrictEqual(projection$, { c: 300 });
		})

		it('does not return unknown source attribute', function() {
			projection_.alias('d', 'c');

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, {});
		})
	})

	describe('reflect', function() {
		beforeEach(function() {
			projection_ = new Projection(source_);
		})
		
		it('no attributes', function() {
			projection_.reflect();

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, {});
		})

		it('single attribute', function() {
			projection_.reflect('a');

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { a: 100 });
		})

		it('multiple attributes', function() {
			projection_.reflect('a', 'b');

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { a: 100, b: 200 });
		})

		it('with actor', function() {
			source_.set('b', 300, 'foo');
			projection_.reflect('a', 'b');

			const projection$ = projection_.snapshot('foo');

			assert.deepStrictEqual(projection$, { a: 100, b: 300 });
		})

		it('after changing source', function() {
			projection_.reflect('a');

			source_.set('a', 500);

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { a: 500 });
		})
	})

	describe('project', function() {
		beforeEach(function() {
			projection_ = new Projection(source_);
		})
		
		it('snapshots correctly', function() {
			projection_.project('c', function(actor) {
				const a = this.get('a');
				const b = this.get('b');

				return a + b;
			});

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { c: 300 });
		})

		it('snapshots correctly for actor', function() {
			source_.set('a', 400, 'foo');

			projection_.project('c', function(actor) {
				const a = this.snapshotAttribute('a', actor);
				const b = this.snapshotAttribute('b', actor);

				return a + b;
			});

			const projection$ = projection_.snapshot('foo');

			assert.deepStrictEqual(projection$, { c: 600 });
		})
	})

	describe('map', function() {
		beforeEach(function() {
			projection_ = new Projection(source_);
		})
		
		it('snapshots correctly', function() {
			projection_.map('a', a => a + 300);

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { a: 400 });
		})

		it('specifying target attribute', function() {
			projection_.map('a', a => a + 300, 'c');

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { c: 400 });
		})

		it('snapshots correctly for actor', function() {
			source_.set('a', 400, 'foo');

			projection_.map('a', a => a - 500);

			const projection$ = projection_.snapshot('foo');

			assert.deepStrictEqual(projection$, { a: -100 });
		})
	})

	describe('reduce', function() {
		beforeEach(function() {
			projection_ = new Projection(source_);
		})
		
		it('snapshots correctly', function() {
			projection_.reduce('c', ({a, b}) => a + b, 'a', 'b');

			const projection$ = projection_.snapshot();

			assert.deepStrictEqual(projection$, { c: 300 });
		})
	})

})