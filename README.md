# RSA Project: Discrete Structures, Fall 2026

Group: Fatima Shahzad (25L-0664), Meerab Siddique(25L-0534)

## Files

| File | What it is |
|---|---|
| `rsa.h`, `rsa.cpp` | RSA functions B0 to B8 |
| `test_rsa.cpp` | Tests for every function (B9) |
| `demo.cpp` | Interactive demo (B9) |
| `break_key.cpp` | Breaks the toy key (B10) |
| `computations.pdf` | Part A, handwritten |

## Compile and run (Part B)

Run these inside the `core` folder.

```
g++ -std=c++17 -O2 rsa.cpp test_rsa.cpp -o test_rsa
./test_rsa
```
Expected output: `All tests passed`

```
g++ -std=c++17 -O2 rsa.cpp demo.cpp -o demo
./demo
```

```
g++ -std=c++17 -O2 rsa.cpp break_key.cpp -o break_key
./break_key
```

## Output of break_key (B10)

```
p = 1000003
q = 1000033
Private key d = 983264276609
Decrypted message = NUMBERTHEORYISFUNX
```

The final X is padding, so the message is NUMBER THEORY IS FUN.

## Bonus: Web UI

The UI runs on our own `rsa.cpp` from Part B. A small C++ server (`server/server.cpp`) calls the Part B functions and the web page in `web/` shows the results. The core files are unchanged.

Pages: Keys, Encrypt, Decrypt, Break a Key, and a step-by-step Walkthrough animation (Euclid's algorithm, fast exponentiation table, encryption and decryption).

### Run it (Windows, from the `server` folder)

1. Download the helper header once:
```
curl -L -o httplib.h https://raw.githubusercontent.com/yhirose/cpp-httplib/master/httplib.h
```
2. Compile:
```
g++ -std=c++17 -O2 -static server.cpp ../core/rsa.cpp -o server.exe -lws2_32
```
3. Run:
```
./server.exe
```
4. Open http://localhost:8765 in a browser.

## Sources and credits

- Rosen, Discrete Mathematics and Its Applications, sections 4.1 to 4.4 and 4.6, and the course lecture slides.
- UI (HTML, CSS, JavaScript) and the web server glue code were written with AI assistance: Claude by Anthropic. Parts A and B were done by us.
- cpp-httplib by Yuji Hirose (MIT license), used only for the UI web server: https://github.com/yhirose/cpp-httplib
