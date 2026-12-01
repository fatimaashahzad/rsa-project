# RSA Project — Discrete Structures

**Course:** Discrete Structures  
**Semester:** Fall 2026  
**Project:** RSA Encryption and Decryption  
**Language:** C++17  
**Group:** Pair of 2 students

---

## 1. Project Overview

This project implements the RSA public-key cryptosystem using number theory concepts studied in Discrete Structures.

The project covers:

- Modular arithmetic and congruences
- Fast modular exponentiation
- Euclidean and Extended Euclidean Algorithms
- Greatest Common Divisor (GCD)
- Modular multiplicative inverses
- Prime number testing
- RSA key generation
- RSA encryption and decryption
- Text encryption and decryption
- Breaking a small RSA key using trial division

The implementation follows the concepts from Rosen's *Discrete Mathematics and Its Applications*, Sections 4.1–4.4 and 4.6, along with the course lectures on number theory for RSA.

## 2. Project Structure

The project contains the following files:

| File | Description |
|---|---|
| `rsa.h` | Function declarations and required header files |
| `rsa.cpp` | RSA implementation (B0–B8) |
| `test_rsa.cpp` | Unit tests for the RSA functions |
| `demo.cpp` | Interactive RSA demonstration |
| `break_key.cpp` | Program to factor a small RSA key and recover the message |
| `computations.pdf` | Handwritten solutions for Part A |

## 3. Implementation Details

The RSA implementation is divided into the following tasks:

- **B0 — `mul_mod`:** Calculates modular multiplication using repeated doubling to avoid integer overflow.
- **B1 — `mod_exp`:** Performs fast modular exponentiation using repeated squaring.
- **B2 — `gcd`:** Calculates the greatest common divisor using the Euclidean Algorithm.
- **B3 — `extended_gcd`:** Finds the GCD and Bézout coefficients.
- **B4 — `mod_inverse`:** Calculates the modular multiplicative inverse.
- **B5 — `is_prime`:** Checks whether a number is prime using trial division.
- **B6 — `generate_keys`:** Generates the RSA public and private keys.
- **B7 — `encrypt` and `decrypt`:** Encrypts and decrypts numerical messages.
- **B8 — `block_size`, `encrypt_text` and `decrypt_text`:** Converts text into numerical blocks and performs RSA text encryption and decryption.
- **B9 — Tests and Demo:** Tests the implementation and demonstrates the RSA process interactively.
- **B10 — Break a Toy Key:** Factors a small RSA modulus, calculates the private key, and decrypts the provided ciphertext.

All functions are implemented in C++ without using external big-integer or cryptography libraries.

## 4. Compilation and Execution

### A. Compile and run unit tests

```bash
g++ -std=c++17 -O2 rsa.cpp test_rsa.cpp -o test_rsa
```

Run the tests:

```bash
./test_rsa
```

Expected output:

```text
All tests passed
```

### B. Compile and run the interactive demo

```bash
g++ -std=c++17 -O2 rsa.cpp demo.cpp -o demo
```

Run:

```bash
./demo
```

The demo asks the user to enter two prime numbers and a public exponent. It generates the RSA keys, accepts a message, encrypts it, and decrypts the ciphertext to recover the original message.

### C. Compile and run the key-breaking program

```bash
g++ -std=c++17 -O2 rsa.cpp break_key.cpp -o break_key
```

Run:

```bash
./break_key
```

## 5. B10 — Breaking the Toy RSA Key

The instructor provided the following public key and ciphertext:

**Public key:**

- \(n = 1000036000099\)
- \(e = 65537\)

**Ciphertext:**

```text
0614157364221 0502078796304 0031583460315
```

The program uses trial division to factor the modulus and recover the private key.

### Recovered values

```text
p = 1000003
q = 1000033
n = 1000036000099
d = 983264276609
```

### Decrypted message

```text
NUMBERTHEORYISFUNX
```

The final `X` is padding added during text encryption to complete the last block.

### Explanation

1. Trial division finds the two prime factors of \(n\).
2. The program calculates Euler's totient:

   \[
   \phi(n)=(p-1)(q-1)
   \]

3. It calculates the private exponent:

   \[
   d=e^{-1}\pmod{\phi(n)}
   \]

4. It uses `decrypt_text` to decrypt the provided ciphertext.
5. The original message is recovered.

This demonstrates why small RSA keys are insecure: an attacker can factor the modulus and calculate the private key.

## 6. Error Handling

The implementation uses `std::invalid_argument` to report invalid inputs with short error messages.

Examples include:

- Invalid modulus
- No modular inverse
- Invalid prime numbers
- Equal prime numbers
- Invalid public exponent
- Message blocks that are too large
- Invalid decrypted text values

## 7. Conclusion

This project demonstrates the mathematical foundations and practical implementation of the RSA cryptosystem.

It combines number theory algorithms with C++ programming to generate keys, encrypt and decrypt messages, validate inputs, and demonstrate how an RSA key can be broken when its modulus is too small.

The project also highlights the importance of using sufficiently large prime numbers to protect RSA encryption.

---

**Course:** Discrete Structures  
**Semester:** Fall 2026  
**Project:** RSA Project