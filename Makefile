# The Eightfold: one voyage, five languages.
#
#   make voyage   plan the course, fly it, report, anchor it, grow the hull
#   make test     every part's own tests
#
# Each step prints what it did; the first one that fails stops the voyage.

PY ?= python
BUILD := build

.PHONY: voyage plan fly report charter hull test test-flight test-navigator test-charter brain clean

voyage: plan fly report charter hull
	@echo "voyage: complete"

plan:
	@mkdir -p $(BUILD)
	$(PY) navigator/plan.py --out $(BUILD)/waypoints.txt

fly:
	cargo run --release -q --manifest-path flight/Cargo.toml -- $(BUILD)/waypoints.txt $(BUILD)/flightlog.csv

report:
	$(PY) navigator/report.py $(BUILD)/flightlog.csv

charter:
	cd charter && VOYAGE_HASH=$$(cat ../$(BUILD)/voyage.hash) forge test --match-test Anchors -vv

hull:
	kannaka-hdl check hull/hull.khdl
	kannaka-hdl grow hull/hull.khdl --unresolved stub --emit json -o $(BUILD)/hull.json
	kannaka-hdl grow hull/hull.khdl --unresolved stub --emit html -o $(BUILD)/hull.html

test: test-flight test-navigator test-charter
	kannaka-hdl check hull/hull.khdl
	@echo "test: every part passed"

test-flight:
	cargo test -q --manifest-path flight/Cargo.toml

test-navigator:
	$(PY) -m pytest -q navigator/tests

test-charter:
	cd charter && forge test

# The reflexes are proved when the crate builds, from a Bazel module that has
# Rattle as @rattle (see README.md).
brain:
	cd brain && bazel build //:reflexes

clean:
	rm -rf $(BUILD) flight/target charter/build
