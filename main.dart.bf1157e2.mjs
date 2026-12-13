// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: (l, r) => l === r,
      AC: o => o instanceof Uint8ClampedArray,
      AD: (x0,x1) => x0.createElement(x1),
      AE: (x0,x1) => x0.getComputedStyle(x1),
      AF: x0 => x0.right,
      AG: (x0,x1) => x0.get(x1),
      AH: x0 => x0.state,
      AI: x0 => x0.trustedTypes,
      AJ: (x0,x1) => { x0.action = x1 },
      AK: x0 => x0.Segmenter,
      AL: () => globalThis.navigator,
      AM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      AN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      AO: x0 => x0.error,
      AP: (x0,x1) => x0.sqlite3_value_double(x1),
      AQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      AR: x0 => x0.openKeyCursor(),
      AS: x0 => x0.click(),
      AT: x0 => x0.length,
      B: () => globalThis.Promise.resolve(),
      BB: x0 => x0.random(),
      BC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      BD: x0 => x0.scale,
      BE: x0 => x0.documentElement,
      BF: x0 => x0.clientY,
      BG: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      BH: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      BI: (x0,x1) => { x0.crossOrigin = x1 },
      BJ: (x0,x1) => { x0.method = x1 },
      BK: () => new TextDecoder(),
      BL: (x0,x1,x2) => x0.addEventListener(x1,x2),
      BM: x0 => x0.send(),
      BN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BO: (x0,x1) => { x0.onabort = x1 },
      BP: (x0,x1) => x0.sqlite3_value_int64(x1),
      BQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      BR: x0 => x0.primaryKey,
      BS: x0 => x0.children,
      BT: x0 => x0.files,
      C: (x0,x1) => x0.then(x1),
      CB: () => globalThis.Math,
      CC: Function.prototype.call.bind(DataView.prototype.setInt32),
      CD: x0 => x0.visualViewport,
      CE: x0 => x0.computedStyleMap(),
      CF: x0 => x0.clientX,
      CG: (x0,x1) => x0.forEach(x1),
      CH: (x0,x1) => x0.go(x1),
      CI: (x0,x1) => x0.createElement(x1),
      CJ: (x0,x1) => { x0.noValidate = x1 },
      CK: a => a.pop(),
      CL: () => globalThis.window,
      CM: x0 => x0.type,
      CN: (x0,x1,x2) => x0.addEventListener(x1,x2),
      CO: (x0,x1) => { x0.oncomplete = x1 },
      CP: (x0,x1) => x0.sqlite3_value_type(x1),
      CQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      CR: (x0,x1,x2) => x0.open(x1,x2),
      CS: (x0,x1) => { x0.download = x1 },
      CT: x0 => x0.target,
      D: () => new Error().stack,
      DB: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      DC: Function.prototype.call.bind(DataView.prototype.setUint32),
      DD: x0 => x0.devicePixelRatio,
      DE: (x0,x1) => x0.get(x1),
      DF: x0 => x0.changedTouches,
      DG: x0 => x0.name,
      DH: x0 => x0.state,
      DI: (x0,x1) => x0.requestAnimationFrame(x1),
      DJ: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      DK: x0 => x0.click(),
      DL: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      DM: x0 => x0.response,
      DN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DO: (x0,x1) => x0.objectStore(x1),
      DP: (x0,x1,x2) => x0.sqlite3_extended_result_codes(x1,x2),
      DQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      DR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      DS: (x0,x1) => { x0.display = x1 },
      DT: (x0,x1) => x0.replaceChildren(x1),
      E: o => o === undefined,
      EB: b => !!b,
      EC: Function.prototype.call.bind(DataView.prototype.setInt16),
      ED: x0 => x0.height,
      EE: (o, p) => p in o,
      EF: x0 => x0.key,
      EG: x0 => x0.statusText,
      EH: (x0,x1) => x0.sendEnvelope(x1),
      EI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EJ: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      EK: (x0,x1) => x0.getElementsByClassName(x1),
      EL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EM: (x0,x1) => { x0.responseType = x1 },
      EN: x0 => x0.send(),
      EO: (x0,x1) => x0.sqlite3_get_autocommit(x1),
      EP: (x0,x1,x2,x3,x4) => x0.sqlite3_open_v2(x1,x2,x3,x4),
      EQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      ER: (x0,x1) => { x0.onupgradeneeded = x1 },
      ES: x0 => x0.style,
      ET: (x0,x1) => { x0.accept = x1 },
      F: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      FB: () => globalThis.document,
      FC: Function.prototype.call.bind(DataView.prototype.setUint16),
      FD: x0 => x0.width,
      FE: (x0,x1) => { x0.textContent = x1 },
      FF: x0 => x0.identifier,
      FG: x0 => x0.url,
      FH: (x0,x1,x2,x3) => x0.emit(x1,x2,x3),
      FI: x0 => x0.now(),
      FJ: (x0,x1) => x0.getContext(x1),
      FK: (x0,x1) => x0.dispatchEvent(x1),
      FL: x0 => x0.detail,
      FM: x0 => x0.vendor,
      FN: x0 => x0.status,
      FO: (x0,x1) => x0.sqlite3_finalize(x1),
      FP: x0 => x0.sqlite3_initialize(),
      FQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      FR: x0 => ({autoIncrement: x0}),
      FS: (x0,x1) => { x0.href = x1 },
      FT: (x0,x1) => { x0.multiple = x1 },
      G: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      GB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GC: Function.prototype.call.bind(DataView.prototype.setUint8),
      GD: x0 => x0.screen,
      GE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GF: x0 => x0.touches,
      GG: x0 => x0.status,
      GH: () => globalThis.Sentry.getReplay(),
      GI: x0 => x0.performance,
      GJ: (x0,x1) => { x0.height = x1 },
      GK: (x0,x1) => x0.createEvent(x1),
      GL: (x0,x1,x2) => x0.addEventListener(x1,x2),
      GM: x0 => x0.tee(),
      GN: x0 => x0.response,
      GO: (x0,x1) => x0.sqlite3_reset(x1),
      GP: (x0,x1,x2,x3) => x0.dart_sqlite3_register_vfs(x1,x2,x3),
      GQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      GR: (x0,x1,x2) => x0.createObjectStore(x1,x2),
      GS: (x0,x1,x2) => ({files: x0,title: x1,text: x2}),
      GT: (x0,x1) => { x0.type = x1 },
      H: o => String(o),
      HB: (x0,x1) => x0.focus(x1),
      HC: Function.prototype.call.bind(DataView.prototype.setInt8),
      HD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      HE: x0 => x0.matches,
      HF: x0 => x0.pressure,
      HG: x0 => x0.getReader(),
      HH: (o, m, a) => o[m].apply(o, a),
      HI: (x0,x1) => x0.removeProperty(x1),
      HJ: (x0,x1) => { x0.width = x1 },
      HK: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      HL: () => globalThis.window,
      HM: x0 => x0.getReader(),
      HN: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      HO: x0 => x0.buffer,
      HP: (x0,x1,x2) => globalThis.Atomics.wait(x0,x1,x2),
      HQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      HR: x0 => ({unique: x0}),
      HS: (x0,x1) => ({files: x0,text: x1}),
      HT: (x0,x1) => x0.getAttribute(x1),
      I: Function.prototype.call.bind(Number.prototype.toString),
      IB: () => ({}),
      IC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ID: x0 => x0.tabIndex,
      IE: (x0,x1) => x0.matchMedia(x1),
      IF: x0 => x0.tiltY,
      IG: x0 => x0.read(),
      IH: () => Date.now(),
      II: (x0,x1,x2) => x0.insertBefore(x1,x2),
      IJ: (x0,x1) => x0.transferFromImageBitmap(x1),
      IK: x0 => x0.readText(),
      IL: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      IM: x0 => x0.length,
      IN: (x0,x1) => { x0.responseType = x1 },
      IO: (x0,x1) => x0.sqlite3_errstr(x1),
      IP: (x0,x1) => globalThis.Atomics.load(x0,x1),
      IQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      IR: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      IS: (x0,x1) => ({files: x0,title: x1}),
      IT: (x0,x1) => x0.debug(x1),
      J: Function.prototype.call.bind(BigInt.prototype.toString),
      JB: (o, p, v) => o[p] = v,
      JC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      JD: (x0,x1) => x0.contains(x1),
      JE: x0 => x0.matches,
      JF: x0 => x0.tiltX,
      JG: x0 => x0.value,
      JH: () => typeof dartUseDateNowForTicks !== "undefined",
      JI: x0 => x0.id,
      JJ: x0 => x0.height,
      JK: x0 => x0.clipboard,
      JL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      JM: x0 => x0.value,
      JN: () => new XMLHttpRequest(),
      JO: (x0,x1) => x0.sqlite3_errmsg(x1),
      JP: (x0,x1,x2) => globalThis.Atomics.notify(x0,x1,x2),
      JQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      JR: (x0,x1) => x0.createObjectStore(x1),
      JS: x0 => ({files: x0}),
      JT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      K: s => JSON.stringify(s),
      KB: () => [],
      KC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.activeElement,
      KE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      KF: x0 => x0.pointerType,
      KG: x0 => x0.done,
      KH: () => 1000 * performance.now(),
      KI: (x0,x1) => x0.querySelectorAll(x1),
      KJ: x0 => x0.width,
      KK: (x0,x1) => x0.writeText(x1),
      KL: x0 => x0.naturalHeight,
      KM: x0 => x0.done,
      KN: x0 => globalThis.URL.createObjectURL(x0),
      KO: (x0,x1) => x0.sqlite3_error_offset(x1),
      KP: (x0,x1,x2) => globalThis.Atomics.store(x0,x1,x2),
      KQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      KR: x0 => x0.oldVersion,
      KS: (x0,x1) => ({title: x0,text: x1}),
      KT: (x0,x1) => x0.createScriptURL(x1),
      L: Function.prototype.call.bind(Number.prototype.toString),
      LB: (a, i) => a.push(i),
      LC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.parentNode,
      LE: f => f.dartFunction,
      LF: x0 => x0.pointerId,
      LG: x0 => x0.cancel(),
      LH: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      LI: x0 => x0.offsetHeight,
      LJ: x0 => x0.rasterEndMilliseconds,
      LK: x0 => x0.unlock(),
      LL: x0 => x0.naturalWidth,
      LM: x0 => x0.read(),
      LN: x0 => ({type: x0}),
      LO: (x0,x1) => x0.sqlite3_extended_errcode(x1),
      LP: (x0,x1,x2) => x0.setInt32(x1,x2),
      LQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      LR: () => globalThis.indexedDB,
      LS: x0 => ({text: x0}),
      LT: (x0,x1) => x0.appendChild(x1),
      M: Function.prototype.call.bind(String.prototype.indexOf),
      MB: x0 => new Int8Array(x0),
      MC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      MD: x0 => x0.tagName,
      ME: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      MF: x0 => x0.getCoalescedEvents(),
      MG: x0 => x0.body,
      MH: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      MI: x0 => x0.offsetWidth,
      MJ: x0 => x0.rasterStartMilliseconds,
      MK: (x0,x1) => x0.lock(x1),
      ML: (x0,x1) => x0.createElement(x1),
      MM: x0 => x0.cancel(),
      MN: (x0,x1) => new Blob(x0,x1),
      MO: (x0,x1) => x0.sqlite3_step(x1),
      MP: (x0,x1,x2) => x0.setBigInt64(x1,x2),
      MQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      MR: (x0,x1) => ({name: x0,length: x1}),
      MS: () => ({}),
      MT: (x0,x1) => { x0.nonce = x1 },
      N: (s, p, i) => s.lastIndexOf(p, i),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ND: x0 => x0.target,
      NE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      NF: s => s.trimLeft(),
      NG: x0 => x0.headers,
      NH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NI: (x0,x1) => x0.removeAttribute(x1),
      NJ: x0 => x0.imageBitmaps,
      NK: x0 => x0.orientation,
      NL: (x0,x1) => { x0.pointerEvents = x1 },
      NM: x0 => x0.body,
      NN: () => new MessageChannel(),
      NO: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_blob(x1,x2,x3,x4),
      NP: x0 => new Worker(x0),
      NQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      NR: (x0,x1) => x0.update(x1),
      NS: (x0,x1,x2) => new File(x0,x1,x2),
      NT: x0 => x0.nonce,
      O: o => o,
      OB: x0 => new Uint8Array(x0),
      OC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      OD: x0 => x0.clientY,
      OE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      OF: s => s.toUpperCase(),
      OG: x0 => x0.signal,
      OH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OI: (x0,x1) => { x0.tabIndex = x1 },
      OJ: x0 => x0.canvasKitMaximumSurfaces,
      OK: (x0,x1) => x0.querySelector(x1),
      OL: (x0,x1) => { x0.height = x1 },
      OM: (x0,x1) => x0.get(x1),
      ON: x0 => new BroadcastChannel(x0),
      OO: (x0,x1) => x0.dart_sqlite3_malloc(x1),
      OP: (x0,x1,x2) => new DataView(x0,x1,x2),
      OQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      OR: x0 => x0.name,
      OS: (x0,x1) => { x0.type = x1 },
      OT: (x0,x1) => { x0.src = x1 },
      P: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      PB: x0 => new Uint8ClampedArray(x0),
      PC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      PD: x0 => x0.clientX,
      PE: (o, i) => o[i],
      PF: x0 => x0.pop(),
      PG: x0 => x0.abort(),
      PH: x0 => x0.body,
      PI: x0 => x0.stopPropagation(),
      PJ: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      PK: (x0,x1) => { x0.title = x1 },
      PL: (x0,x1) => { x0.width = x1 },
      PM: x0 => x0.headers,
      PN: x0 => globalThis.Array.isArray(x0),
      PO: (x0,x1,x2,x3,x4) => x0.dart_sqlite3_bind_text(x1,x2,x3,x4),
      PP: () => globalThis.Uint8Array,
      PQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      PR: x0 => globalThis.IDBKeyRange.only(x0),
      PS: (x0,x1) => x0.key(x1),
      PT: (x0,x1) => { x0.defer = x1 },
      Q: x0 => x0.index,
      QB: x0 => new Int16Array(x0),
      QC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      QD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      QE: o => o.length,
      QF: x0 => x0.flags,
      QG: x0 => x0.origin,
      QH: () => globalThis.document,
      QI: x0 => x0.value,
      QJ: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      QK: (x0,x1) => x0.vibrate(x1),
      QL: x0 => x0.style,
      QM: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      QN: x0 => x0.table,
      QO: (x0,x1,x2,x3) => x0.sqlite3_bind_double(x1,x2,x3),
      QP: x0 => x0.communicationBuffer,
      QQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      QR: (x0,x1,x2) => x0.put(x1,x2),
      QS: x0 => x0.length,
      QT: (x0,x1) => { x0.async = x1 },
      R: (x0,x1) => x0.exec(x1),
      RB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      RC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      RD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      RE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      RF: (a, s) => a.join(s),
      RG: x0 => x0.location,
      RH: () => globalThis.window._flutter_skwasmInstance,
      RI: x0 => x0.disabled,
      RJ: x0 => x0.maxHeight,
      RK: x0 => x0.content,
      RL: (x0,x1) => { x0.src = x1 },
      RM: (a, s, e) => a.splice(s, e),
      RN: x0 => x0.kind,
      RO: (x0,x1,x2,x3) => x0.sqlite3_bind_int64(x1,x2,x3),
      RP: () => globalThis.Int32Array,
      RQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      RR: (x0,x1) => x0.getKey(x1),
      RS: (x0,x1) => x0.getElementById(x1),
      RT: () => globalThis.console,
      S: (x0,x1) => { x0.lastIndex = x1 },
      SB: x0 => new Uint16Array(x0),
      SC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      SD: (x0,x1) => x0.closest(x1),
      SE: x0 => x0.language,
      SF: (x0,x1) => x0.error(x1),
      SG: () => globalThis.window,
      SH: () => globalThis.window.flutterCanvasKit,
      SI: (x0,x1) => { x0.type = x1 },
      SJ: x0 => x0.maxWidth,
      SK: x0 => x0.document,
      SL: () => globalThis.document,
      SM: x0 => x0.install(),
      SN: (x0,x1) => x0.postMessage(x1),
      SO: x0 => globalThis.BigInt(x0),
      SP: x0 => x0.byteLength,
      SQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SR: (x0,x1) => x0.delete(x1),
      SS: (x0,x1,x2) => x0.setAttribute(x1,x2),
      ST: x0 => x0.trustedTypes,
      T: o => o,
      TB: x0 => new Int32Array(x0),
      TC: (x0,x1) => x0.querySelector(x1),
      TD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      TE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      TF: () => globalThis.console,
      TG: (o, p) => p in o,
      TH: () => globalThis.globalThis,
      TI: (x0,x1) => { x0.min = x1 },
      TJ: x0 => x0.minHeight,
      TK: () => new Array(),
      TL: x0 => x0.nextSibling,
      TM: x0 => x0.request(),
      TN: (x0,x1) => ({kind: x0,table: x1}),
      TO: (o, a) => o + a,
      TP: x0 => x0.synchronizationBuffer,
      TQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      TR: (x0,x1) => x0.put(x1),
      TS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TT: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      U: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.item(x1),
      UD: (handle) => clearTimeout(handle),
      UE: () => globalThis.window.FinalizationRegistry,
      UF: s => s.trimRight(),
      UG: x0 => x0.groups,
      UH: x0 => x0.remove(),
      UI: (x0,x1) => { x0.max = x1 },
      UJ: x0 => x0.minWidth,
      UK: (x0,x1) => new WebSocket(x0,x1),
      UL: (x0,x1) => x0.debug(x1),
      UM: x0 => new Blob(x0),
      UN: () => ({}),
      UO: (o, a) => o * a,
      UP: (x0,x1,x2) => x0.postMessage(x1,x2),
      UQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      UR: (x0,x1,x2) => x0.postMessage(x1,x2),
      US: (x0,x1,x2) => x0.addEventListener(x1,x2),
      UT: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      V: o => o instanceof RegExp,
      VB: x0 => new Uint32Array(x0),
      VC: x0 => x0.length,
      VD: x0 => x0.maxTouchPoints,
      VE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VF: x0 => x0.blur(),
      VG: (x0,x1,x2) => x0.emit(x1,x2),
      VH: (x0,x1) => x0.querySelectorAll(x1),
      VI: (x0,x1) => { x0.value = x1 },
      VJ: (handle) => clearInterval(handle),
      VK: x0 => x0.reason,
      VL: x0 => x0.src,
      VM: x0 => x0.stream(),
      VN: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      VO: (x0,x1,x2) => x0.sqlite3_bind_null(x1,x2),
      VP: x0 => new SharedArrayBuffer(x0),
      VQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      VR: x0 => x0.randomUUID(),
      VS: (x0,x1) => { x0.target = x1 },
      VT: (x0,x1) => x0.query(x1),
      W: (string, times) => string.repeat(times),
      WB: x0 => new Float32Array(x0),
      WC: (x0,x1) => x0.querySelectorAll(x1),
      WD: x0 => x0.platform,
      WE: x0 => new window.FinalizationRegistry(x0),
      WF: x0 => x0.button,
      WG: x0 => globalThis.Sentry.addBreadcrumb(x0),
      WH: (x0,x1) => x0.item(x1),
      WI: (x0,x1) => { x0.disabled = x1 },
      WJ: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      WK: x0 => x0.code,
      WL: x0 => x0.close(),
      WM: x0 => new DecompressionStream(x0),
      WN: (x0,x1,x2,x3) => x0.request(x1,x2,x3),
      WO: (x0,x1) => x0.sqlite3_bind_parameter_count(x1),
      WP: (x0,x1,x2,x3) => ({clientVersion: x0,root: x1,synchronizationBuffer: x2,communicationBuffer: x3}),
      WQ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WR: () => globalThis.crypto,
      WS: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      WT: x0 => x0.state,
      X: o => o,
      XB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      XC: (x0,x1) => x0.getAttribute(x1),
      XD: (x0,x1) => x0.contains(x1),
      XE: (x0,x1) => x0.unregister(x1),
      XF: (x0,x1) => x0.prepend(x1),
      XG: (a, i) => a.splice(i, 1),
      XH: x0 => x0.length,
      XI: (a, l) => a.length = l,
      XJ: () => Date.now(),
      XK: x0 => x0.data,
      XL: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      XM: (x0,x1) => x0.pipeThrough(x1),
      XN: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      XO: (x0,x1) => x0.sqlite3_stmt_isexplain(x1),
      XP: x0 => x0.close(),
      XQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      XR: x0 => x0.port2,
      XS: (x0,x1) => { x0.innerHTML = x1 },
      XT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      Y: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      YB: x0 => new Float64Array(x0),
      YC: x0 => x0.remove(),
      YD: (a, i, v) => a[i] = v,
      YE: x0 => x0.preventDefault(),
      YF: x0 => x0.parentElement,
      YG: secondsSinceEpoch => {
        const date = new Date(secondsSinceEpoch * 1000);
        const match = /\((.*)\)/.exec(date.toString());
        if (match == null) {
            // This should never happen on any recent browser.
            return '';
        }
        return match[1];
      },
      YH: () => globalThis.Sentry.close(),
      YI: (x0,x1) => { x0.scrollTop = x1 },
      YJ: x0 => x0.debugSkipFontRetryDelay,
      YK: (x0,x1,x2) => x0.close(x1,x2),
      YL: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      YM: x0 => new Response(x0),
      YN: (o,s,v) => o[s] = v,
      YO: (x0,x1) => x0.dart_sqlite3_free(x1),
      YP: x0 => x0.getSize(),
      YQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      YR: x0 => x0.terminate(),
      YS: x0 => x0.document,
      YT: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      Z: x0 => x0.dotAll,
      ZB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      ZC: (x0,x1) => x0.appendChild(x1),
      ZD: (decoder, codeUnits) => decoder.decode(codeUnits),
      ZE: x0 => x0.parent,
      ZF: x0 => x0.innerHeight,
      ZG: x0 => x0.devicePixelRatio,
      ZH: (o, p, v) => o[p] = v,
      ZI: (x0,x1) => { x0.scrollLeft = x1 },
      ZJ: x0 => x0.status,
      ZK: (x0,x1) => x0.close(x1),
      ZL: (x0,x1) => x0.createImageBitmap(x1),
      ZM: x0 => x0.arrayBuffer(),
      ZN: () => Symbol("jsBoxedDartObjectProperty"),
      ZO: (x0,x1,x2,x3,x4,x5,x6) => x0.sqlite3_prepare_v3(x1,x2,x3,x4,x5,x6),
      ZP: (x0,x1) => x0.truncate(x1),
      ZQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      ZR: (x0,x1) => new SharedWorker(x0,x1),
      ZS: x0 => x0.baseURI,
      ZT: (x0,x1,x2) => ({enableHighAccuracy: x0,timeout: x1,maximumAge: x2}),
      a: x0 => x0.unicode,
      aB: x0 => new ArrayBuffer(x0),
      aC: (x0,x1) => x0.append(x1),
      aD: () => new TextDecoder("utf-8", {fatal: true}),
      aE: x0 => x0.timeStamp,
      aF: x0 => x0.innerWidth,
      aG: x0 => x0.availWidth,
      aH: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      aI: (d, digits) => d.toFixed(digits),
      aJ: x0 => new Uint8Array(x0),
      aK: x0 => x0.close(),
      aL: x0 => new Blob(x0),
      aM: x0 => x0.clearMarks(),
      aN: (x0,x1) => x0.call(x1),
      aO: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_exec(x1,x2,x3,x4,x5),
      aP: x0 => ({at: x0}),
      aQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      aR: x0 => x0.start(),
      aS: (x0,x1) => x0.querySelector(x1),
      aT: (x0,x1,x2,x3) => x0.getCurrentPosition(x1,x2,x3),
      b: x0 => x0.ignoreCase,
      bB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      bC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      bD: () => new TextDecoder("utf-8", {fatal: false}),
      bE: (x0,x1) => x0.hasAttribute(x1),
      bF: x0 => x0.height,
      bG: x0 => x0.availHeight,
      bH: x0 => globalThis.Sentry.init(x0),
      bI: (x0,x1) => x0.add(x1),
      bJ: (x0,x1,x2) => x0.set(x1,x2),
      bK: (x0,x1) => x0.send(x1),
      bL: x0 => x0.close(),
      bM: x0 => x0.clearMeasures(),
      bN: x0 => x0.locks,
      bO: (x0,x1,x2) => x0.sqlite3_column_name(x1,x2),
      bP: x0 => x0.flush(),
      bQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3) { return wasmFunction(f,arguments.length,x0,x1,x2,x3) }),
      bR: x0 => x0.port,
      bS: (x0,x1) => { x0.id = x1 },
      bT: x0 => x0.message,
      c: x0 => x0.multiline,
      cB: (x0,x1,x2) => new DataView(x0,x1,x2),
      cC: x0 => x0.style,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.type,
      cF: x0 => x0.width,
      cG: x0 => x0.screen,
      cH: () => new Sentry.getClient(),
      cI: (x0,x1) => { x0.value = x1 },
      cJ: x0 => x0.buffer,
      cK: x0 => x0.readyState,
      cL: x0 => x0.naturalHeight,
      cM: (x0,x1) => x0.parse(x1),
      cN: () => globalThis.navigator,
      cO: (x0,x1,x2) => x0.sqlite3_column_blob(x1,x2),
      cP: (x0,x1) => x0.write(x1),
      cQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      cR: (x0,x1) => x0.getItem(x1),
      cS: x0 => globalThis.URL.revokeObjectURL(x0),
      cT: x0 => x0.code,
      d: s => new Date(s * 1000).getTimezoneOffset() * 60,
      dB: (o, p) => o[p],
      dC: x0 => x0.debugShowSemanticsNodes,
      dD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      dE: (x0,x1) => x0.getModifierState(x1),
      dF: x0 => x0.clientHeight,
      dG: x0 => x0.type,
      dH: x0 => x0.getOptions(),
      dI: x0 => x0.value,
      dJ: x0 => x0.wasmMemory,
      dK: (x0,x1) => { x0.binaryType = x1 },
      dL: x0 => x0.naturalWidth,
      dM: (x0,x1,x2) => x0.mark(x1,x2),
      dN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dO: (x0,x1,x2) => x0.sqlite3_column_bytes(x1,x2),
      dP: (x0,x1,x2) => x0.write(x1,x2),
      dQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      dR: x0 => x0.localStorage,
      dS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dT: x0 => x0.speed,
      e: Date.now,
      eB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      eC: (x0,x1) => x0.warn(x1),
      eD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      eE: x0 => x0.buttons,
      eF: x0 => x0.clientWidth,
      eG: x0 => x0.orientation,
      eH: (x0,x1) => { x0.name = x1 },
      eI: x0 => x0.selectionDirection,
      eJ: () => globalThis.window._flutter_skwasmInstance,
      eK: x0 => x0.applyUpdate(),
      eL: (x0,x1) => { x0.src = x1 },
      eM: (x0,x1,x2,x3) => x0.measure(x1,x2,x3),
      eN: (x0,x1) => x0.postMessage(x1),
      eO: (x0,x1,x2) => x0.sqlite3_column_text(x1,x2),
      eP: x0 => x0.createSyncAccessHandle(),
      eQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return wasmFunction(f,arguments.length,x0,x1,x2,x3,x4) }),
      eR: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      eS: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      eT: x0 => x0.heading,
      f: s => printToConsole(s),
      fB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      fC: x0 => x0.console,
      fD: (s) => +s,
      fE: x0 => x0.ctrlKey,
      fF: x0 => x0.isConnected,
      fG: x0 => x0.deviceMemory,
      fH: (x0,x1) => { x0.sdk = x1 },
      fI: x0 => x0.selectionStart,
      fJ: x0 => x0.arrayBuffer(),
      fK: () => globalThis.lagiButuhPwa,
      fL: x0 => x0.displayHeight,
      fM: () => globalThis.JSON,
      fN: x0 => x0.close(),
      fO: (x0,x1,x2) => x0.sqlite3_column_double(x1,x2),
      fP: x0 => ({create: x0}),
      fQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      fR: x0 => x0.history,
      fS: x0 => x0.size,
      fT: x0 => x0.accuracy,
      g: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      gB: o => o.byteOffset,
      gC: () => globalThis.window,
      gD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      gE: x0 => x0.getBoundingClientRect(),
      gF: x0 => x0.head,
      gG: x0 => x0.onLine,
      gH: x0 => x0.sdk,
      gI: x0 => x0.selectionEnd,
      gJ: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      gK: x0 => x0.installed,
      gL: x0 => x0.displayWidth,
      gM: x0 => x0.clearMarks,
      gN: (x0,x1) => ({i: x0,p: x1}),
      gO: x0 => globalThis.Number(x0),
      gP: (x0,x1,x2) => x0.getFileHandle(x1,x2),
      gQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      gR: x0 => x0.href,
      gS: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      gT: x0 => x0.altitudeAccuracy,
      h: (x0,x1) => x0.didCreateEngineInitializer(x1),
      hB: o => o.buffer,
      hC: (o, c) => o instanceof c,
      hD: s => s.trim(),
      hE: x0 => x0.y,
      hF: (x0,x1) => { x0.content = x1 },
      hG: x0 => x0.navigator,
      hH: () => globalThis.Sentry.globalHandlersIntegration(),
      hI: x0 => x0.selectionDirection,
      hJ: (x0,x1) => x0.fetch(x1),
      hK: x0 => x0.updateAvailable,
      hL: x0 => x0.duration,
      hM: x0 => x0.clearMeasures,
      hN: (x0,x1) => ({c: x0,r: x1}),
      hO: x0 => globalThis.Number.isSafeInteger(x0),
      hP: x0 => ({create: x0}),
      hQ: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      hR: (x0,x1) => x0.removeItem(x1),
      hS: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      hT: x0 => x0.altitude,
      i: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iB: Function.prototype.call.bind(DataView.prototype.getUint8),
      iC: (x0,x1) => x0[x1],
      iD: x0 => x0.classList,
      iE: x0 => x0.x,
      iF: (x0,x1) => { x0.name = x1 },
      iG: x0 => x0.pathname,
      iH: () => globalThis.Sentry.dedupeIntegration(),
      iI: x0 => x0.selectionStart,
      iJ: x0 => x0.fontFallbackBaseUrl,
      iK: x0 => x0.canInstall,
      iL: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      iM: x0 => x0.mark,
      iN: (x0,x1) => { x0.onmessage = x1 },
      iO: (o, a) => o % a,
      iP: (x0,x1,x2) => x0.getDirectoryHandle(x1,x2),
      iQ: (x0,x1) => x0.getBigInt64(x1),
      iR: (x0,x1,x2) => x0.setItem(x1,x2),
      iS: x0 => x0.height,
      iT: x0 => x0.timestamp,
      j: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      jB: (b, o) => new DataView(b, o),
      jC: x0 => x0.length,
      jD: x0 => x0.relatedTarget,
      jE: x0 => x0.top,
      jF: (x0,x1) => x0.removeChild(x1),
      jG: x0 => x0.userAgent,
      jH: () => globalThis.Sentry.httpContextIntegration(),
      jI: x0 => x0.selectionEnd,
      jJ: (x0,x1,x2) => x0.slice(x1,x2),
      jK: x0 => new WeakRef(x0),
      jL: (x0,x1) => x0.decode(x1),
      jM: x0 => x0.measure,
      jN: (o, a) => o == a,
      jO: (o, a) => o / a,
      jP: (x0,x1) => new URL(x0,x1),
      jQ: (x0,x1) => x0.getInt32(x1),
      jR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jS: x0 => x0.width,
      jT: x0 => x0.longitude,
      k: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      kB: (b, o, l) => new DataView(b, o, l),
      kC: (string, token) => string.split(token),
      kD: x0 => x0.hasFocus(),
      kE: x0 => x0.left,
      kF: x0 => x0.firstChild,
      kG: (x0,x1) => x0.matchMedia(x1),
      kH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      kI: (x0,x1) => { x0.name = x1 },
      kJ: (x0,x1) => x0.decode(x1),
      kK: x0 => x0.deref(),
      kL: x0 => x0.image,
      kM: () => globalThis.performance,
      kN: x0 => x0.r,
      kO: (x0,x1,x2) => x0.sqlite3_column_int64(x1,x2),
      kP: x0 => x0.pathname,
      kQ: (x0,x1) => x0.read(x1),
      kR: x0 => x0.close(),
      kS: (x0,x1) => x0.getContext(x1),
      kT: x0 => x0.latitude,
      l: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      lC: o => o instanceof Array,
      lD: x0 => x0.shiftKey,
      lE: x0 => x0.scrollTop,
      lF: x0 => x0.viewConstraints,
      lG: x0 => x0.matches,
      lH: (x0,x1) => ({block: x0,beforeAddRecordingEvent: x1}),
      lI: (x0,x1) => { x0.placeholder = x1 },
      lJ: (x0,x1) => x0.adoptText(x1),
      lK: () => globalThis.WeakRef,
      lL: x0 => x0.close(),
      lM: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      lN: x0 => x0.c,
      lO: (x0,x1,x2) => x0.sqlite3_column_type(x1,x2),
      lP: x0 => x0.getDirectory(),
      lQ: (x0,x1,x2) => x0.read(x1,x2),
      lR: (x0,x1) => { x0.onmessage = x1 },
      lS: (x0,x1) => { x0.height = x1 },
      lT: x0 => x0.coords,
      m: x0 => new Promise(x0),
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      mC: (a, i) => a[i],
      mD: x0 => x0.body,
      mE: x0 => x0.offsetTop,
      mF: x0 => x0.hostElement,
      mG: x0 => x0.platform,
      mH: x0 => globalThis.Sentry.replayIntegration(x0),
      mI: (x0,x1) => { x0.autocomplete = x1 },
      mJ: x0 => x0.first(),
      mK: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      mL: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      mM: x0 => x0.arrayBuffer(),
      mN: x0 => x0.p,
      mO: (x0,x1) => x0.sqlite3_column_count(x1),
      mP: x0 => x0.storage,
      mQ: () => globalThis.WebAssembly,
      mR: x0 => x0.hostElement,
      mS: (x0,x1) => { x0.width = x1 },
      mT: x0 => x0.permissions,
      n: (x0,x1,x2) => x0.call(x1,x2),
      nB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      nC: a => a.length,
      nD: x0 => x0.visibilityState,
      nE: x0 => x0.scrollLeft,
      nF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      nG: (map, o, v) => map.set(o, v),
      nH: (o, t) => typeof o === t,
      nI: (x0,x1) => { x0.name = x1 },
      nJ: x0 => x0.next(),
      nK: (a, s, e) => a.slice(s, e),
      nL: x0 => new window.ImageDecoder(x0),
      nM: (x0,x1) => { x0.height = x1 },
      nN: x0 => x0.i,
      nO: (x0,x1) => x0.sqlite3_last_insert_rowid(x1),
      nP: () => globalThis.navigator,
      nQ: x0 => x0.href,
      nR: x0 => x0.location,
      nS: x0 => x0.height,
      nT: x0 => x0.geolocation,
      o: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      oB: (t, s) => t.set(s),
      oC: (x0,x1) => x0.test(x1),
      oD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      oE: x0 => x0.offsetLeft,
      oF: x0 => ({runApp: x0}),
      oG: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      oH: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      oI: (x0,x1) => { x0.placeholder = x1 },
      oJ: x0 => x0.current(),
      oK: (a, l) => a.length = l,
      oL: x0 => x0.name,
      oM: (x0,x1) => { x0.width = x1 },
      oN: x0 => x0.port1,
      oO: (x0,x1) => x0.sqlite3_close_v2(x1),
      oP: (x0,x1) => globalThis.fetch(x0,x1),
      oQ: (x0,x1) => x0.openCursor(x1),
      oR: (x0,x1) => x0.getModifierState(x1),
      oS: x0 => x0.width,
      oT: (x0,x1,x2) => globalThis.firebase_core.registerVersion(x0,x1,x2),
      p: x0 => new Array(x0),
      pB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      pC: x0 => x0.userAgent,
      pD: x0 => x0.disconnect(),
      pE: x0 => x0.offsetParent,
      pF: (x0,x1) => x0.getRandomValues(x1),
      pG: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      pH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      pI: (x0,x1) => { x0.spellcheck = x1 },
      pJ: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      pK: (x0,x1) => globalThis.Sentry.setTag(x0,x1),
      pL: x0 => x0.repetitionCount,
      pM: x0 => x0.convertToBlob(),
      pN: (x0,x1) => x0.sqlite3_changes(x1),
      pO: (x0,x1,x2,x3,x4,x5,x6) => x0.dart_sqlite3_create_function_v2(x1,x2,x3,x4,x5,x6),
      pP: (x0,x1) => x0.sqlite3session_delete(x1),
      pQ: x0 => x0.arrayBuffer(),
      pR: x0 => x0.metaKey,
      pS: (x0,x1) => { x0.src = x1 },
      pT: x0 => x0.sessionStorage,
      q: o => [o],
      qB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      qC: x0 => x0.navigator,
      qD: x0 => new Intl.Locale(x0),
      qE: x0 => x0.offsetY,
      qF: () => globalThis.crypto,
      qG: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      qH: x0 => ({createScriptURL: x0}),
      qI: (x0,x1) => { x0.disabled = x1 },
      qJ: x0 => x0.v8BreakIterator,
      qK: x0 => globalThis.Sentry.setTag(x0),
      qL: x0 => x0.frameCount,
      qM: (x0,x1,x2) => new ImageData(x0,x1,x2),
      qN: (x0,x1,x2) => x0.transaction(x1,x2),
      qO: (x0,x1,x2,x3) => x0.sqlite3_result_error(x1,x2,x3),
      qP: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      qQ: () => globalThis.Blob,
      qR: x0 => x0.altKey,
      qS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qT: x0 => x0.extraAssets,
      r: (o0, o1) => [o0, o1],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      rC: Function.prototype.call.bind(String.prototype.toLowerCase),
      rD: x0 => x0.region,
      rE: x0 => x0.offsetX,
      rF: l => new DataView(new ArrayBuffer(l)),
      rG: o => o.byteLength,
      rH: (x0,x1,x2) => x0.createPolicy(x1,x2),
      rI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      rJ: () => globalThis.Intl,
      rK: (x0,x1,x2,x3,x4) => x0.show(x1,x2,x3,x4),
      rL: x0 => x0.selectedTrack,
      rM: (x0,x1) => x0.getContext(x1),
      rN: x0 => x0.close(),
      rO: (x0,x1,x2) => x0.sqlite3_result_subtype(x1,x2),
      rP: (x0,x1) => x0.unregister(x1),
      rQ: x0 => x0.value,
      rR: x0 => x0.ctrlKey,
      rS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      rT: x0 => x0.fontManifest,
      s: (o0, o1, o2) => [o0, o1, o2],
      sB: Function.prototype.call.bind(DataView.prototype.getUint32),
      sC: Object.is,
      sD: x0 => x0.script,
      sE: (o, p, r) => o.replace(p, () => r),
      sF: () => new WeakMap(),
      sG: x0 => x0.hash,
      sH: (x0,x1,x2) => x0.createScriptURL(x1,x2),
      sI: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      sJ: (x0,x1) => x0.segment(x1),
      sK: x0 => x0.supported,
      sL: x0 => x0.completed,
      sM: (x0,x1) => new OffscreenCanvas(x0,x1),
      sN: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      sO: (x0,x1,x2,x3,x4) => x0.sqlite3_result_blob64(x1,x2,x3,x4),
      sP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sQ: x0 => x0.key,
      sR: x0 => x0.isComposing,
      sS: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      sT: x0 => x0.assetManifest,
      t: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      tB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      tC: x0 => x0.vendor,
      tD: x0 => x0.language,
      tE: (o, p, r) => o.replaceAll(p, () => r),
      tF: (map, o) => map.get(o),
      tG: x0 => x0.location,
      tH: x0 => x0.hasChildNodes(),
      tI: x0 => x0.data,
      tJ: x0 => x0.index,
      tK: () => globalThis.lagiButuhNotify,
      tL: x0 => x0.ready,
      tM: x0 => x0.allocationSize(),
      tN: x0 => x0.commit(),
      tO: (x0,x1,x2,x3,x4) => x0.sqlite3_result_text(x1,x2,x3,x4),
      tP: x0 => new FinalizationRegistry(x0),
      tQ: x0 => x0.continue(),
      tR: x0 => x0.code,
      tS: (x0,x1) => { x0.onerror = x1 },
      tT: x0 => x0.buildConfig,
      u: (x0,x1,x2) => { x0[x1] = x2 },
      uB: Function.prototype.call.bind(DataView.prototype.getInt32),
      uC: (x0,x1) => x0.createTextNode(x1),
      uD: x0 => x0.languages,
      uE: x0 => x0.deltaMode,
      uF: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      uG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      uH: (x0,x1,x2) => x0.insertBefore(x1,x2),
      uI: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      uJ: x0 => x0.next(),
      uK: x0 => x0.visibilityState,
      uL: x0 => x0.tracks,
      uM: (x0,x1) => x0.copyTo(x1),
      uN: x0 => x0.abort(),
      uO: (x0,x1,x2) => x0.sqlite3_result_double(x1,x2),
      uP: () => globalThis.FinalizationRegistry,
      uQ: x0 => x0.error,
      uR: x0 => x0.repeat,
      uS: (x0,x1) => { x0.oncancel = x1 },
      uT: x0 => x0.assetBase,
      v: (o, p) => o[p],
      vB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      vC: (x0,x1) => { x0.id = x1 },
      vD: (x0,x1) => x0.observe(x1),
      vE: x0 => x0.deltaY,
      vF: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      vG: x0 => x0.history,
      vH: (x0,x1) => x0.append(x1),
      vI: x0 => x0.keyCode,
      vJ: x0 => x0.value,
      vK: () => globalThis.document,
      vL: () => globalThis.window.ImageDecoder,
      vM: (x0,x1) => x0.toDataURL(x1),
      vN: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      vO: (x0,x1,x2) => x0.sqlite3_result_int64(x1,x2),
      vP: x0 => x0.exports,
      vQ: x0 => x0.result,
      vR: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vS: (x0,x1) => { x0.onchange = x1 },
      vT: x0 => x0.loader,
      w: () => globalThis,
      wB: o => o instanceof Uint16Array,
      wC: (x0,x1) => { x0.nonce = x1 },
      wD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      wE: x0 => x0.deltaX,
      wF: (a, b) => a == b ? 0 : (a > b ? 1 : -1),
      wG: x0 => x0.search,
      wH: x0 => x0.firstChild,
      wI: (x0,x1) => x0.scrollIntoView(x1),
      wJ: x0 => x0.done,
      wK: x0 => x0.permission,
      wL: () => new FileReader(),
      wM: x0 => x0.format,
      wN: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      wO: (x0,x1) => x0.sqlite3_result_null(x1),
      wP: x0 => x0.call(),
      wQ: (x0,x1) => globalThis.IDBKeyRange.bound(x0,x1),
      wR: (x0,x1) => x0.canShare(x1),
      wS: x0 => x0.type,
      wT: () => globalThis._flutter,
      x: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      xB: Function.prototype.call.bind(DataView.prototype.getUint16),
      xC: x0 => x0.nonce,
      xD: x0 => new ResizeObserver(x0),
      xE: x0 => x0.wheelDeltaY,
      xF: () => new AbortController(),
      xG: x0 => x0.pathname,
      xH: x0 => x0.head,
      xI: x0 => x0.multiViewEnabled,
      xJ: x0 => x0.iterator,
      xK: (a, i) => a.splice(i, 1)[0],
      xL: (x0,x1) => x0.readAsArrayBuffer(x1),
      xM: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      xN: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      xO: (x0,x1) => x0.sqlite3_value_blob(x1),
      xP: x0 => x0.instance,
      xQ: x0 => x0.length,
      xR: (x0,x1) => x0.share(x1),
      xS: x0 => x0.lastModified,
      y: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      yB: o => o instanceof Int16Array,
      yC: () => globalThis.window.flutterConfiguration,
      yD: (x0,x1) => x0.getPropertyValue(x1),
      yE: x0 => x0.wheelDeltaX,
      yF: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      yG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      yH: (x0,x1) => { x0.integrity = x1 },
      yI: (x0,x1) => x0.replaceWith(x1),
      yJ: () => globalThis.Symbol,
      yK: x0 => x0.persist(),
      yL: x0 => x0.result,
      yM: x0 => x0.data,
      yN: (x0,x1) => { x0.onerror = x1 },
      yO: (x0,x1) => x0.sqlite3_value_bytes(x1),
      yP: (x0,x1,x2) => x0.instantiateStreaming(x1,x2),
      yQ: (x0,x1) => x0.get(x1),
      yR: x0 => x0.message,
      yS: x0 => x0.name,
      z: (x0,x1) => ({addView: x0,removeView: x1}),
      zB: Function.prototype.call.bind(DataView.prototype.getInt16),
      zC: (x0,x1) => x0.attachShadow(x1),
      zD: x0 => globalThis.parseFloat(x0),
      zE: x0 => x0.bottom,
      zF: (x0,x1) => globalThis.fetch(x0,x1),
      zG: o => Object.keys(o),
      zH: (x0,x1) => { x0.src = x1 },
      zI: (x0,x1) => { x0.className = x1 },
      zJ: (x0,x1) => new Intl.Segmenter(x0,x1),
      zK: x0 => x0.storage,
      zL: () => new XMLHttpRequest(),
      zM: x0 => x0.decode(),
      zN: x0 => new DOMException(x0),
      zO: (x0,x1) => x0.sqlite3_value_text(x1),
      zP: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zQ: (x0,x1) => x0.index(x1),
      zR: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      zS: (x0,x1) => x0.item(x1),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
