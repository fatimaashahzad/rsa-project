//
//#include "rsa.h"
//#include <iostream>
//#include <cassert>
//using namespace std;
//
//int main()
//{
//    // B0
//    assert(mul_mod(7, 8, 5) == 1);
//    assert(mul_mod(0, 99, 7) == 0);
//
//    assert(mul_mod(123456789012ULL, 987654321098ULL,
//        1000036000099ULL) == 813538246183ULL);
//
//    // B1
//    assert(mod_exp(3, 644, 645) == 36);
//    assert(mod_exp(1819, 13, 2537) == 2081);
//    assert(mod_exp(5, 0, 7) == 1);
//
//    // B2
//    assert(gcd(252, 198) == 18);
//    assert(gcd(13, 2436) == 1);
//    assert(gcd(17, 0) == 17);
//
//    // B3
//    long long s, t;
//
//    assert(extended_gcd(252, 198, s, t) == 18);
//    assert(s == 4 && t == -5);
//
//    // B4
//    assert(mod_inverse(3, 7) == 5);
//    assert(mod_inverse(101, 4620) == 1601);
//    assert(mod_inverse(13, 2436) == 937);
//
//    // B5
//    assert(is_prime(2));
//    assert(is_prime(2539));
//    assert(!is_prime(0));
//    assert(!is_prime(1));
//    assert(!is_prime(561));
//
//    // B6
//    uint64 n, d;
//
//    generate_keys(43, 59, 13, n, d);
//
//    assert(n == 2537);
//    assert(d == 937);
//
//    // B7
//    assert(encrypt(1819, 2537, 13) == 2081);
//    assert(encrypt(1415, 2537, 13) == 2182);
//
//    assert(decrypt(981, 2537, 937) == 704);
//    assert(decrypt(461, 2537, 937) == 1115);
//
//    // B8
//    assert(block_size(2537) == 2);
//
//    assert(encrypt_text("STOP", 2537, 13) == "2081 2182");
//
//    assert(encrypt_text("Stop!", 2537, 13) == "2081 2182");
//
//    assert(encrypt_text("abc", 2537, 13) == "0001 0027");
//
//    assert(decrypt_text("0981 0461", 2537, 937) == "HELP");
//
//    assert(decrypt_text(
//        encrypt_text("DISCRETE", 2537, 13),
//        2537, 937) == "DISCRETE");
//
//    cout << "All tests passed";
//
//    return 0;
//}
