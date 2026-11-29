//#include <iostream>
//#include <string>
//#include <cctype>
//#include <limits>
//#include "rsa.h"
//
//using namespace std;
//
//// Keep only letters and convert them to uppercase
//string clean_text(const string& text) {
//    string cleaned;
//
//    for (char c : text) {
//        if (isalpha(static_cast<unsigned char>(c))) {
//            cleaned += toupper(static_cast<unsigned char>(c));
//        }
//    }
//
//    return cleaned;
//}
//
//// Convert cleaned text into plaintext numerical blocks
//string plaintext_blocks(string text, int k) {
//    while (text.length() % k != 0) {
//        text += 'X';
//    }
//
//    string result;
//
//    for (size_t i = 0; i < text.length(); i += k) {
//        uint64 M = 0;
//
//        for (int j = 0; j < k; j++) {
//            M = M * 100 + (text[i + j] - 'A');
//        }
//
//        if (!result.empty()) {
//            result += " ";
//        }
//
//        result += to_string(M);
//    }
//
//    return result;
//}
//
//int main() {
//    uint64 p, q, e, n, d;
//    int k;
//
//    // Keep asking for keys until valid ones are entered
//    while (true) {
//        cout << "Enter p: ";
//        cin >> p ;
//        cout << endl;
//        cout << "Enter q: ";
//        cin >>  q ;
//        cout << endl;
//        cout << "Enter e: ";
//        cin >> e;
//        cout << endl;
//        try {
//            generate_keys(p, q, e, n, d);
//            k = block_size(n);
//            break;
//        }
//        catch (const invalid_argument& ex) {
//            cout << ex.what() << endl;
//        }
//    }
//
//    // Display keys and block size
//    cout << "Public key: n = " << n << ", e = " << e << endl;
//    cout << "Private key: d = " << d << endl;
//    cout << "Block size: " << k << " letters" << endl;
//
//    // Consume the leftover newline
//    cin.ignore(numeric_limits<streamsize>::max(), '\n');
//
//    // Read message
//    string message;
//    cout << "Message: ";
//    getline(cin, message);
//
//    // Clean the message
//    string cleaned = clean_text(message);
//    cout << "Cleaned: " << cleaned << endl;
//
//    // Display plaintext numerical blocks
//    string plain_blocks = plaintext_blocks(cleaned, k);
//    cout << "Plaintext blocks: " << plain_blocks << endl;
//
//    // Encrypt the message
//    string ciphertext = encrypt_text(message, n, e);
//    cout << "Ciphertext: " << ciphertext << endl;
//
//    // Decrypt and display recovered message
//    string decrypted = decrypt_text(ciphertext, n, d);
//    cout << "Decrypted: " << decrypted << endl;
//
//    return 0;
//}
//
//
//
