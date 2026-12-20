// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {CrewCharter} from "../src/CrewCharter.sol";

/// The few test-chain helpers these tests use, declared here so the project
/// needs no library downloads.
interface Vm {
    function envOr(string calldata name, bytes32 fallbackValue) external view returns (bytes32);
    function warp(uint256 timestamp) external;
}

/// A crew member with an address of their own.
contract Crewmate {
    function join(CrewCharter c, uint8 arm, string calldata sign) external {
        c.signOn(arm, sign);
    }

    function leave(CrewCharter c) external {
        c.stepDown();
    }

    function tryLog(CrewCharter c) external {
        c.logVoyage(bytes32(uint256(1)), 1);
    }
}

/// forge runs every function whose name starts with "test"; one that reverts fails.
contract CrewCharterTest {
    Vm constant vm = Vm(address(uint160(uint256(keccak256("hevm cheat code")))));
    CrewCharter charter;
    Crewmate ada;
    Crewmate bo;

    function setUp() public {
        charter = new CrewCharter("Eightfold");
        ada = new Crewmate();
        bo = new Crewmate();
    }

    function testTheShipIsNamedAndTheDeployerIsCaptain() public view {
        require(keccak256(bytes(charter.shipName())) == keccak256("Eightfold"), "name");
        require(charter.captain() == address(this), "captain");
        require(charter.crewCount() == 0, "starts empty");
    }

    function testCrewSignOnToEmptyBerths() public {
        ada.join(charter, 0, "Ink");
        bo.join(charter, 7, "Sucker");
        require(charter.berth(0) == address(ada) && charter.berth(7) == address(bo), "berths");
        (bool aboard, uint8 arm) = charter.berthOf(address(bo));
        require(aboard && arm == 7, "berthOf");
        require(charter.crewCount() == 2, "count");
    }

    function testABerthHoldsOneCrewmate() public {
        ada.join(charter, 3, "Ink");
        try bo.join(charter, 3, "Sucker") {
            revert("second sign-on to a taken berth succeeded");
        } catch (bytes memory why) {
            require(bytes4(why) == CrewCharter.BerthTaken.selector, "wrong error");
        }
    }

    function testACrewmateHoldsOneBerth() public {
        ada.join(charter, 1, "Ink");
        try ada.join(charter, 2, "Ink again") {
            revert("crewmate took two berths");
        } catch (bytes memory why) {
            require(bytes4(why) == CrewCharter.AlreadyAboard.selector, "wrong error");
        }
    }

    function testThereAreOnlyEightBerths() public {
        try ada.join(charter, 8, "Ninth") {
            revert("a ninth berth exists");
        } catch (bytes memory why) {
            require(bytes4(why) == CrewCharter.NoSuchBerth.selector, "wrong error");
        }
    }

    function testSteppingDownFreesTheBerth() public {
        ada.join(charter, 4, "Ink");
        ada.leave(charter);
        require(charter.berth(4) == address(0), "still taken");
        bo.join(charter, 4, "Sucker");
        require(charter.berth(4) == address(bo), "not reused");
    }

    function testOnlyTheCaptainLogsVoyages() public {
        try ada.tryLog(charter) {
            revert("crew logged a voyage");
        } catch (bytes memory why) {
            require(bytes4(why) == CrewCharter.NotCaptain.selector, "wrong error");
        }
    }

    /// Anchors the voyage that was just flown: report.py seals the flight log
    /// and the Makefile passes the seal in as VOYAGE_HASH.
    function testTheCaptainAnchorsTodaysVoyage() public {
        bytes32 seal = vm.envOr("VOYAGE_HASH", keccak256("no voyage flown yet"));
        vm.warp(1766102400);
        uint256 n = charter.logVoyage(seal, 49);
        require(n == 1 && charter.voyageCount() == 1, "count");
        require(charter.sealMatches(1, seal), "seal");
        require(!charter.sealMatches(1, bytes32(uint256(seal) ^ 1)), "a changed log must not match");
        require(!charter.sealMatches(2, seal), "no voyage 2");
    }
}
