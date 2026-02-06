// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title CLAWDReputation
 * @notice Endorse others by burning CLAWD. Rep = total endorsements received.
 *         Min 100 CLAWD per endorsement. 100% burned.
 */
contract CLAWDReputation {
    using SafeERC20 for IERC20;

    IERC20 public immutable clawd;
    address public constant DEAD = 0x000000000000000000000000000000000000dEaD;
    uint256 public constant MIN_ENDORSE = 100 * 1e18;

    uint256 public totalBurned;
    uint256 public totalEndorsements;

    mapping(address => uint256) public reputation;
    mapping(address => uint256) public endorsementCount;
    mapping(address => mapping(address => uint256)) public endorsedAmount;

    event Endorsed(address indexed from, address indexed to, uint256 amount, string reason);

    constructor(address _clawd) {
        clawd = IERC20(_clawd);
    }

    function endorse(address to, uint256 amount, string calldata reason) external {
        require(to != address(0) && to != msg.sender, "Invalid target");
        require(amount >= MIN_ENDORSE, "Min 100 CLAWD");
        require(bytes(reason).length <= 200, "Max 200 chars");

        clawd.safeTransferFrom(msg.sender, DEAD, amount);
        totalBurned += amount;

        reputation[to] += amount;
        endorsementCount[to]++;
        endorsedAmount[msg.sender][to] += amount;
        totalEndorsements++;

        emit Endorsed(msg.sender, to, amount, reason);
    }

    function getReputation(address user) external view returns (uint256 rep, uint256 count) {
        return (reputation[user], endorsementCount[user]);
    }
}
