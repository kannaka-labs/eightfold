// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title The Eightfold's crew charter
/// @notice The ship has eight arms and so eight berths. Anyone can sign on to
/// an empty berth, one berth each, and step down when they like. Only the
/// captain logs a voyage: the seal (SHA-256) of its flight log, and how far it
/// went, so anyone can check a log they are shown against the one the ship
/// kept.
contract CrewCharter {
    uint8 public constant BERTHS = 8;

    address public immutable captain;
    string public shipName;

    /// Who sits in each berth (address zero when empty).
    address[8] public berth;
    mapping(address => uint8) private berthPlusOne;
    mapping(address => string) public callSign;

    struct Voyage {
        bytes32 seal;
        uint32 metres;
        uint64 loggedAt;
    }

    Voyage[] public voyages;

    event SignedOn(uint8 indexed arm, address indexed crew, string callSign);
    event SteppedDown(uint8 indexed arm, address indexed crew);
    event VoyageLogged(uint256 indexed number, bytes32 seal, uint32 metres);

    error NoSuchBerth(uint8 arm);
    error BerthTaken(uint8 arm);
    error AlreadyAboard(uint8 arm);
    error NotAboard();
    error NotCaptain();
    error EmptySeal();
    error CallSignLength();

    constructor(string memory name) {
        captain = msg.sender;
        shipName = name;
    }

    function signOn(uint8 arm, string calldata sign) external {
        if (arm >= BERTHS) revert NoSuchBerth(arm);
        if (berth[arm] != address(0)) revert BerthTaken(arm);
        if (berthPlusOne[msg.sender] != 0) revert AlreadyAboard(berthPlusOne[msg.sender] - 1);
        uint256 n = bytes(sign).length;
        if (n == 0 || n > 32) revert CallSignLength();
        berth[arm] = msg.sender;
        berthPlusOne[msg.sender] = arm + 1;
        callSign[msg.sender] = sign;
        emit SignedOn(arm, msg.sender, sign);
    }

    function stepDown() external {
        uint8 p = berthPlusOne[msg.sender];
        if (p == 0) revert NotAboard();
        uint8 arm = p - 1;
        delete berth[arm];
        delete berthPlusOne[msg.sender];
        delete callSign[msg.sender];
        emit SteppedDown(arm, msg.sender);
    }

    function berthOf(address crew) external view returns (bool aboard, uint8 arm) {
        uint8 p = berthPlusOne[crew];
        return (p != 0, p == 0 ? 0 : p - 1);
    }

    function crewCount() public view returns (uint8 n) {
        for (uint8 i = 0; i < BERTHS; i++) {
            if (berth[i] != address(0)) n++;
        }
    }

    function logVoyage(bytes32 seal, uint32 metres) external returns (uint256 number) {
        if (msg.sender != captain) revert NotCaptain();
        if (seal == bytes32(0)) revert EmptySeal();
        voyages.push(Voyage(seal, metres, uint64(block.timestamp)));
        number = voyages.length;
        emit VoyageLogged(number, seal, metres);
    }

    function voyageCount() external view returns (uint256) {
        return voyages.length;
    }

    /// True when `seal` is the seal of voyage `number` (counting from 1).
    function sealMatches(uint256 number, bytes32 seal) external view returns (bool) {
        return number >= 1 && number <= voyages.length && voyages[number - 1].seal == seal;
    }
}
