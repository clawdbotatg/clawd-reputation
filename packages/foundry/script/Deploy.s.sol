//SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;
import "./DeployHelpers.s.sol";
import { DeployCLAWDReputation } from "./DeployCLAWDReputation.s.sol";
contract DeployScript is ScaffoldETHDeploy {
  function run() external { DeployCLAWDReputation d = new DeployCLAWDReputation(); d.run(); }
}
