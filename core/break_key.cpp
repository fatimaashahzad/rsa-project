

#include <iostream>
#include "rsa.h"

using namespace std;

int main() {
    uint64 n = 1000036000099ULL;
    uint64 e = 65537;

    string ciphertext =
        "0614157364221 0502078796304 0031583460315";

    // Step 1: Factor n using trial division
    uint64 p = 0;

    for (uint64 i = 2; i <= n / i; i++) {
        if (n % i == 0) {
            p = i;
            break;
        }
    }

    uint64 q = n / p;

    // Step 2: Calculate phi(n)
    uint64 phi = (p - 1) * (q - 1);

    // Step 3: Recover private key d
    uint64 d = mod_inverse(e, phi);

    // Step 4: Decrypt ciphertext
    string message = decrypt_text(ciphertext, n, d);

    // Display results
    cout << "p = " << p << endl;
    cout << "q = " << q << endl;
    cout << "Private key d = " << d << endl;
    cout << "Decrypted message = " << message << endl;

    return 0;
}
