# gell collections

_provides collection State features_

## Top Level Collections

* allows for collections of State elements to be snapshot

### Tested

* Array
* Set
* Map

## Collection Attributes

* suports any Iterable attribute value
* supports nested arrays
* no wrapping or modification of Iterable (array, Set, etc) needed

## WIP

* use snapshot Symbol to avoid collisions from adding `snapshot` function to built in classes
* Collection State
	* additional attributes besides collection elements
	* common derived attributes
	    * `size`
	* `items` or `elements` atttribute
* Item (or Element) State
    * additional attributes on collection elements
	* `index`
	* `key` (for entries)
	* `value`
* projections
    * keys
	* values
	* entries
	* filtered
