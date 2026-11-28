/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// bt709 tags the H.264 output correctly; the default full-range output shows washed-out white in browsers
Config.setColorSpace("bt709");
Config.setDefaultPremountInSeconds(2);
