
#ifndef RSA_H
#define RSA_H

#include <string>
#include <stdexcept>
#include <vector>

typedef unsigned long long uint64;

// B1
uint64 mul_mod(uint64 a, uint64 b, uint64 m);

uint64 mod_exp(uint64 a, uint64 b, uint64 m);

// B2
uint64 gcd(uint64 a, uint64 b);

// B3
long long extended_gcd(long long a, long long b, long long& s, long long& t);

// B4
uint64 mod_inverse(uint64 a, uint64 m);

// B5
bool is_prime(uint64 n);

// B6
void generate_keys(uint64 p, uint64 q, uint64 e,
    uint64& n, uint64& d);

// B7
uint64 encrypt(uint64 M, uint64 n, uint64 e);

uint64 decrypt(uint64 C, uint64 n, uint64 d);

// B8
int block_size(uint64 n);
std::string encrypt_text(const std::string& text, uint64 n, uint64 e); // B8
std::string decrypt_text(const std::string& blocks, uint64 n, uint64 d);
#endif
