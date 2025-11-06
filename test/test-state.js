import assert from 'node:assert';
import State from '../state.js';

describe('state', function() {
	let state;
	
	describe('empty', function() {
		beforeEach(function() {
			state = new State();
		})
		
		it('constructs correctly', function() {
			assert(state);
		});
		
		it('returns correct snapshot', function() {
			var s = state.snapshot();
			
			assert.deepStrictEqual(s, {});
		});
		
		it('accessing state attribute is not recommended', function() {
			const s = state._state;
		})
		
	})
	
	describe('simple', function() {
		beforeEach(function() {
			state = new State();
		});

		it('correct snapshot for string value', function() {
			state.set('hello', 'world');

			var snapshot = state.snapshot();

			assert.deepStrictEqual(snapshot, { hello: 'world' });
		})
	})

	describe('single attribute', function() {
		beforeEach(function() {
			state = new State();
			
			state.set('foo', 'bar');
		});
		
		it('retrives attribute correctly', function() {
			assert.strictEqual(state.get('foo'), 'bar');
		});
	})
	
	describe('nested state', function() {
		var nested;

		beforeEach(function() {
			nested = new State();

			state.set('foo', nested);
		})

		it('doest not return if snapshot undefined', function() {
			nested.snapshot = z => {}

			var snapshot = state.snapshot();

			assert.deepStrictEqual(snapshot, {});
		});
	})

	describe('public', function() {
		it('string', function() {
			state = new State();
			state.set('message', 'hello');
			
			assert.strictEqual(state.snapshot().message, 'hello')
		});
	});
	
	describe('actor', function() {
		beforeEach(function() {
			state = new State();
		})
		
		describe('empty', function() {
			it('returns correct snapshot', function() {
				var s = state.snapshot('a');
			
				assert.deepStrictEqual(s, {});
			});
		})

		describe('simple', function() {
			it('correct public snapshot for string value', function() {
				state.set('hello', 'world', 'a');
	
				var snapshot = state.snapshot();
	
				assert.deepStrictEqual(snapshot, {});
			})

			it('correct me snapshot for string value', function() {
				state.set('hello', 'world', 'a');
	
				var snapshot = state.snapshot('a');
	
				assert.deepStrictEqual(snapshot, { hello: 'world' });
			})

			it('correct other snapshot for string value', function() {
				state.set('hello', 'world', 'a');
	
				var snapshot = state.snapshot('b');
	
				assert.deepStrictEqual(snapshot, {});
			})
		})

		describe('single attribute', function() {
			beforeEach(function() {
				state.set('foo', 'bar', 'a');
			})

			it('gets the correct state', function() {
				assert.strictEqual(state.get('foo', 'a'), 'bar');
			})
			
			it('returns correct snapshot for public', function() {
				var s = state.snapshot();
			
				assert.deepStrictEqual(s, {});
			});

			it('returns correct snapshot for a', function() {
				var s = state.snapshot('a');
			
				assert.deepStrictEqual(s, { foo: 'bar' });
			});

			it('returns correct snapshot for b', function() {
				var s = state.snapshot('b');
			
				assert.deepStrictEqual(s, {});
			});
		})

		describe('overrides public', function() {
			beforeEach(function() {
				state = new State();
				state.set('foo', 'bar');
				state.set('foo', 'hello', 'a');
			})

			it('returns the correct state for public', function() {
				var s = state.snapshot();
			
				assert.deepStrictEqual(s, { foo: 'bar' });
			});

			it('returns the correct state for a', function() {
				var s = state.snapshot('a');
			
				assert.deepStrictEqual(s, { foo: 'hello' });
			});

			it('returns the correct state for b', function() {
				var s = state.snapshot('b');
			
				assert.deepStrictEqual(s, { foo: 'bar' });
			});
		})
	
		describe('composites', function() {
			var composite;

			beforeEach(function() {
				composite = new State();
				composite.set('foo', 'bar');
			
				state.set('hello', composite, 'a');
			})

			it('returns correct snapshot for public', function() {
				var s = state.snapshot();
			
				assert.deepStrictEqual(s, {});
			});

			it('returns correct snapshot for a', function() {
				var s = state.snapshot('a');
			
				assert.deepStrictEqual(s, { hello: { foo: 'bar' } });
			});

			it('returns correct snapshot for b', function() {
				var s = state.snapshot('b');
			
				assert.deepStrictEqual(s, {});
			});

			it('works with a combination of public and actor attributes', function() {
				composite.set('testing', '123', 'a');
				composite.set('testing', '456', 'b');
				composite.set('right', 'now');
				composite.set('right', 'then', 'b');

				var s = state.snapshot('a');

				assert.strictEqual(s.hello.foo, 'bar');
				assert.strictEqual(s.hello.testing, '123');
				assert.strictEqual(s.hello.right, 'now');
			});
		});

		describe('removing', function() {
			beforeEach(function() {
				state.set('foo', 'bar', 'a');
			})

			it('is undefined after snapshot', function() {
				state.remove('foo', 'a');

				var s = state.snapshot('a');

				assert(!s.foo);
			});
		})
	});
	
	describe('derived attributes', function() {
		beforeEach(function() {
			state = new State();
		})

		describe('public', function() {
			it('snapshots scalar', function() {
				state.set('hello', actor => 'world');

				var s = state.snapshot();
	
				assert.strictEqual(s.hello, 'world');
			});

			it('snapshots composite', function() {
				var composite = new State();
				composite.set('foo', 'bar');

				state.set('hello', actor => composite);

				var s = state.snapshot();
	
				assert.deepStrictEqual(s, { hello: { foo: 'bar' }});
			});			
		})

		describe('actor', function() {
			it('snapshots scalar', function() {
				state.set('hello', actor => actor.length);

				assert.strictEqual(state.snapshot('dan').hello, 3);
				assert.strictEqual(state.snapshot('ryan').hello, 4);
			});

			it('snapshots composite', function() {
				var composite = new State();
				composite.set('length', 3, 'dan');
				composite.set('length', 4, 'ryan');

				state.set('hello', actor => composite);

				assert.deepStrictEqual(state.snapshot('dan'), { hello: { length: 3 }});
			});			
		})

		describe('using get', function() {
			beforeEach(function() {
				state.set('hello', actor => actor ? actor.length : undefined);
			})

			it('returns derived value from get using actor', function() {
				assert.strictEqual(state.get('hello', 'richard'), 7);
			});

			it('returns undefined if not using actor', function() {
				assert(!state.get('hello'));
			});
		})
	})

	describe('snapshot specific attributes', function() {
		beforeEach(function() {
			var hello = new State();
			hello.set('message', 'world')
			hello.set('message', 'dan!', 'dan');

			state = new State();
			state.set('foo', 'bar');
			state.set('hello', hello);
		})

		it('snapshots foo only', function() {
			var s = state.snapshotPartial(['foo']);

			assert.deepStrictEqual(s, { foo: 'bar' })
		});

		it('snapshots foo only as ryan', function() {
			var s = state.snapshotPartial(['foo'], 'ryan');

			assert.deepStrictEqual(s, { foo: 'bar' })
		});

		it('snapshots foo only as dan', function() {
			var s = state.snapshotPartial(['foo'], 'dan');

			assert.deepStrictEqual(s, { foo: 'bar' })
		});

		it('snapshots hello only', function() {
			var s = state.snapshotPartial(['hello']);

			assert.deepStrictEqual(s, { hello: { message: 'world' } });
		});

		it('snapshots hello only as ryan', function() {
			var s = state.snapshotPartial(['hello'], 'ryan');

			assert.deepStrictEqual(s, { hello: { message: 'world' } });
		});

		it('snapshots hello only as dan', function() {
			var s = state.snapshotPartial(['hello'], 'dan');

			assert.deepStrictEqual(s, { hello: { message: 'dan!' } });
		});
	})

	describe('derive', function() {
		beforeEach(function() {
			state = new State();

			state.set('message', 'gello!');
		})

		it('simple', function() {
			state.derive('foo', function() {
				return this.get('message');
			});

			const state$ = state.snapshot();

			assert.strictEqual(state$.foo, 'gello!');
			assert.strictEqual(state.get('foo'), 'gello!');
		})

		it('with actor', function() {
			state.set('message', 'world!', 'a');

			state.derive('foo', function(actor) {
				return this.get('message', actor);
			});

			const state$ = state.snapshot('a');

			assert.strictEqual(state$.foo, 'world!');
			assert.strictEqual(state.get('foo', 'a'), 'world!');
		})

		it('with attributes', function() {
			state.derive('foo', function({ message }) {
				return `${message} world!`
			}, 'message');

			const state$ = state.snapshot();

			assert.strictEqual(state$.foo, 'gello! world!');
			assert.strictEqual(state.get('foo'), 'gello! world!');
		})

		it('with attributes and actor', function() {
			state.set('message', 'gello', 'a');

			state.derive('foo', function({ message }) {
				return `${message} world!`
			}, 'message');

			const state$ = state.snapshot('a');

			assert.strictEqual(state$.foo, 'gello world!');
			assert.strictEqual(state.get('foo', 'a'), 'gello world!');
		})
	})

    describe('snapshot aliases', function() {
        beforeEach(function() {
            state = new State();
			
            state.set('foo', 'bar');
            state.set('gello', 'world!', 'a');
        })

        describe('full snapshot', function() {
            it('without actor', function() {
                const state$ = state.$();

                assert.deepStrictEqual(state$, { foo: 'bar' });
            })

            it('with actor', function() {
                const state$ = state.$('a');

                assert.deepStrictEqual(state$, { foo: 'bar', gello: 'world!' });
            })
        })

        describe('single attribute', function() {
            it('without actor', function() {
                const foo$ = state.$attr('foo');

                assert.deepStrictEqual(foo$, 'bar');
            })

            it('with actor', function() {
                const gello$ = state.$attr('gello', 'a');

                assert.deepStrictEqual(gello$, 'world!');
            })
        })

        describe('partial', function() {
            it('without actor', function() {
                const part$ = state.$part(['foo', 'gello']);

                assert.deepStrictEqual(part$, { foo: 'bar' });
            })

            it('with actor', function() {
                const part$ = state.$part(['foo', 'gello'], 'a');

                assert.deepStrictEqual(part$, { foo: 'bar', gello: 'world!' });
            })
        })
    })

})
