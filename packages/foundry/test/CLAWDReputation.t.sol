// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
import "forge-std/Test.sol";
import "../contracts/CLAWDReputation.sol";
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MockCLAWD is ERC20 {
    constructor() ERC20("CLAWD","CLAWD") { _mint(msg.sender, 100e27); }
}

contract CLAWDReputationTest is Test {
    CLAWDReputation public rep;
    MockCLAWD public clawd;
    address alice = address(0xA11CE);
    address bob = address(0xB0B);
    address constant DEAD = 0x000000000000000000000000000000000000dEaD;
    uint256 constant AMT = 1000 * 1e18;

    function setUp() public {
        clawd = new MockCLAWD();
        rep = new CLAWDReputation(address(clawd));
        clawd.transfer(alice, 1e24);
        vm.prank(alice); clawd.approve(address(rep), type(uint256).max);
    }

    function test_Endorse() public {
        uint256 deadBefore = clawd.balanceOf(DEAD);
        vm.prank(alice); rep.endorse(bob, AMT, "Great builder");
        assertEq(rep.reputation(bob), AMT);
        assertEq(clawd.balanceOf(DEAD), deadBefore + AMT);
    }

    function test_MultipleEndorsements() public {
        vm.prank(alice); rep.endorse(bob, AMT, "R1");
        vm.prank(alice); rep.endorse(bob, AMT, "R2");
        assertEq(rep.endorsementCount(bob), 2);
        assertEq(rep.reputation(bob), AMT * 2);
    }

    function test_GetReputation() public {
        vm.prank(alice); rep.endorse(bob, AMT, "Good");
        (uint256 r, uint256 c) = rep.getReputation(bob);
        assertEq(r, AMT); assertEq(c, 1);
    }

    function test_RevertSelfEndorse() public {
        vm.prank(alice);
        vm.expectRevert(bytes("Invalid target"));
        rep.endorse(alice, AMT, "Self");
    }

    function test_RevertMinAmount() public {
        vm.prank(alice);
        vm.expectRevert(bytes("Min 100 CLAWD"));
        rep.endorse(bob, 10 * 1e18, "Cheap");
    }

    function test_Stats() public {
        vm.prank(alice); rep.endorse(bob, AMT, "Go");
        assertEq(rep.totalEndorsements(), 1);
        assertEq(rep.totalBurned(), AMT);
    }
}
