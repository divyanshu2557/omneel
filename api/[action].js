import {handle} from '../backend.mjs'
import {webHandler} from '../bridge.mjs'
export default {fetch:webHandler(handle)}
