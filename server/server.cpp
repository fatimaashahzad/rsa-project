#include "httplib.h"
#include "../core/rsa.h"
#include <string>
#include <vector>
#include <cstdio>
#include <cstdlib>
#include <cctype>
#include <chrono>
using namespace std;

static const uint64 LIMIT63 = 9223372036854775808ULL;

static string esc(const string& s) {
    string o;
    for (char c : s) {
        if (c == '"' || c == '\\') { o += '\\'; o += c; }
        else if ((unsigned char)c < 32) o += ' ';
        else o += c;
    }
    return o;
}
static string err(const string& m) { return "{\"ok\":false,\"error\":\"" + esc(m) + "\"}"; }

static uint64 need(const httplib::Request& r, const char* k) {
    string s = r.has_param(k) ? r.get_param_value(k) : "";
    if (s.empty() || s.size() > 19) throw invalid_argument(string("Please enter a valid number for ") + k);
    for (char c : s) if (!isdigit((unsigned char)c)) throw invalid_argument(string("Please enter a valid number for ") + k);
    return strtoull(s.c_str(), nullptr, 10);
}
static uint64 needMod(const httplib::Request& r, const char* k) {
    uint64 v = need(r, k);
    if (v >= LIMIT63) throw invalid_argument(string(k) + " must be less than 2^63");
    return v;
}
static vector<string> splitWords(const string& s) {
    vector<string> v; string cur;
    for (char c : s) {
        if (isspace((unsigned char)c)) { if (!cur.empty()) { v.push_back(cur); cur.clear(); } }
        else cur += c;
    }
    if (!cur.empty()) v.push_back(cur);
    return v;
}
static string padTo(uint64 v, size_t width) {
    string s = to_string(v);
    while (s.size() < width) s = "0" + s;
    return s;
}

// ---- /api/keys?p=&q=&e=
static string h_keys(const httplib::Request& r) {
    uint64 p = need(r, "p"), q = need(r, "q"), e = need(r, "e");
    if (p >= 2147483648ULL || q >= 2147483648ULL) throw invalid_argument("p and q must be below 2147483648");
    uint64 n, d;
    generate_keys(p, q, e, n, d);
    uint64 phi = (p - 1) * (q - 1);
    int k = block_size(n);
    return "{\"ok\":true,\"p\":" + to_string(p) + ",\"q\":" + to_string(q) + ",\"e\":" + to_string(e) +
           ",\"n\":" + to_string(n) + ",\"phi\":" + to_string(phi) + ",\"d\":" + to_string(d) +
           ",\"k\":" + to_string(k) + "}";
}

// ---- /api/encrypt?text=&n=&e=
static string h_encrypt(const httplib::Request& r) {
    uint64 n = needMod(r, "n"), e = need(r, "e");
    string text = r.has_param("text") ? r.get_param_value("text") : "";
    int k = block_size(n);
    string clean;
    for (unsigned char c : text) if (isalpha(c)) clean += (char)toupper(c);
    if (clean.empty()) throw invalid_argument("The message has no letters to encrypt");
    while (clean.size() % k != 0) clean += 'X';
    size_t width = to_string(n).size();
    string blocks = "[";
    for (size_t i = 0; i < clean.size(); i += k) {
        uint64 M = 0;
        string letters = clean.substr(i, k);
        for (int j = 0; j < k; j++) M = M * 100 + (clean[i + j] - 'A');
        uint64 C = encrypt(M, n, e);
        if (i) blocks += ",";
        blocks += "{\"letters\":\"" + letters + "\",\"m\":" + to_string(M) + ",\"c\":" + to_string(C) +
                  ",\"cpad\":\"" + padTo(C, width) + "\"}";
    }
    blocks += "]";
    string cipher = encrypt_text(text, n, e);
    return "{\"ok\":true,\"k\":" + to_string(k) + ",\"cleaned\":\"" + clean + "\",\"blocks\":" + blocks +
           ",\"cipher\":\"" + cipher + "\"}";
}

// ---- /api/decrypt?blocks=&n=&d=
static string h_decrypt(const httplib::Request& r) {
    uint64 n = needMod(r, "n"), d = need(r, "d");
    string input = r.has_param("blocks") ? r.get_param_value("blocks") : "";
    vector<string> toks = splitWords(input);
    if (toks.empty()) throw invalid_argument("Please enter the ciphertext blocks");
    string blocks = "[", message;
    for (size_t i = 0; i < toks.size(); i++) {
        for (char c : toks[i]) if (!isdigit((unsigned char)c)) throw invalid_argument("Ciphertext may only contain digits and spaces");
        if (toks[i].size() > 19) throw invalid_argument("A ciphertext block is too long");
        uint64 C = strtoull(toks[i].c_str(), nullptr, 10);
        uint64 M = decrypt(C, n, d);
        string letters = decrypt_text(toks[i], n, d);
        message += letters;
        if (i) blocks += ",";
        blocks += "{\"c\":" + to_string(C) + ",\"m\":" + to_string(M) + ",\"letters\":\"" + letters + "\"}";
    }
    blocks += "]";
    return "{\"ok\":true,\"blocks\":" + blocks + ",\"message\":\"" + message + "\"}";
}

// ---- /api/break?n=&e=&blocks=
static string h_break(const httplib::Request& r) {
    uint64 n = needMod(r, "n"), e = need(r, "e");
    string input = r.has_param("blocks") ? r.get_param_value("blocks") : "";
    auto t0 = chrono::steady_clock::now();
    uint64 p = 0;
    const uint64 CAP = 100000000ULL;
    for (uint64 i = 2; i <= n / i; i++) {
        if (n % i == 0) { p = i; break; }
        if (i > CAP) break;
    }
    if (p == 0) throw invalid_argument("No factor found within the search limit. n may be prime or too large to break this way.");
    uint64 q = n / p;
    uint64 phi = (p - 1) * (q - 1);
    uint64 d = mod_inverse(e, phi);
    string message = input.empty() ? "" : decrypt_text(input, n, d);
    long long ms = chrono::duration_cast<chrono::milliseconds>(chrono::steady_clock::now() - t0).count();
    return "{\"ok\":true,\"p\":" + to_string(p) + ",\"q\":" + to_string(q) + ",\"phi\":" + to_string(phi) +
           ",\"d\":" + to_string(d) + ",\"tries\":" + to_string(p - 1) + ",\"ms\":" + to_string(ms) +
           ",\"message\":\"" + message + "\"}";
}

// ---- /api/modexp?b=&n=&m=   (rows of the table method)
static string h_modexp(const httplib::Request& r) {
    uint64 base = need(r, "b"), ex = need(r, "n"), m = needMod(r, "m");
    if (m == 0) throw invalid_argument("modulus cannot be 0");
    uint64 x = 1 % m, power = base % m;
    int i = 0;
    string rows = "[";
    uint64 e2 = ex;
    while (e2 > 0) {
        int bit = (int)(e2 % 2);
        uint64 pw = power;
        if (bit) x = mul_mod(x, power, m);
        if (i) rows += ",";
        rows += "{\"i\":" + to_string(i) + ",\"bit\":" + to_string(bit) + ",\"power\":" + to_string(pw) +
                ",\"x\":" + to_string(x) + "}";
        power = mul_mod(power, power, m);
        e2 /= 2;
        i++;
    }
    rows += "]";
    uint64 check = mod_exp(base, ex, m);
    return "{\"ok\":true,\"rows\":" + rows + ",\"result\":" + to_string(x) + ",\"check\":" + to_string(check) + "}";
}

// ---- /api/egcd?a=&m=   (division steps and the inverse)
static string h_egcd(const httplib::Request& r) {
    uint64 a = needMod(r, "a"), m = needMod(r, "m");
    if (m == 0) throw invalid_argument("m cannot be 0");
    long long r0 = (long long)a, r1 = (long long)m;
    string rows = "[";
    bool first = true;
    while (r1 != 0) {
        long long q = r0 / r1, rem = r0 % r1;
        if (!first) rows += ",";
        first = false;
        rows += "{\"a\":" + to_string(r0) + ",\"b\":" + to_string(r1) + ",\"q\":" + to_string(q) + ",\"r\":" + to_string(rem) + "}";
        r0 = r1; r1 = rem;
    }
    rows += "]";
    long long s, t;
    long long g = extended_gcd((long long)a, (long long)m, s, t);
    string inv = "null";
    if (g == 1) inv = to_string(mod_inverse(a, m));
    return "{\"ok\":true,\"rows\":" + rows + ",\"g\":" + to_string(g) + ",\"s\":" + to_string(s) +
           ",\"t\":" + to_string(t) + ",\"inverse\":" + inv + "}";
}

static void route(httplib::Server& svr, const char* path, string (*fn)(const httplib::Request&)) {
    svr.Get(path, [fn](const httplib::Request& req, httplib::Response& res) {
        string out;
        try { out = fn(req); }
        catch (const exception& ex) { out = err(ex.what()); }
        res.set_header("Cache-Control", "no-store");
        res.set_content(out, "application/json");
    });
}

int main() {
    httplib::Server svr;
    route(svr, "/api/keys", h_keys);
    route(svr, "/api/encrypt", h_encrypt);
    route(svr, "/api/decrypt", h_decrypt);
    route(svr, "/api/break", h_break);
    route(svr, "/api/modexp", h_modexp);
    route(svr, "/api/egcd", h_egcd);

    svr.set_mount_point("/", "../web");   // serves the web page from the web folder

    const int port = 8765;
    printf("Server running at http://localhost:%d\n", port);
    fflush(stdout);
    if (!svr.listen("127.0.0.1", port)) {
        printf("FAILED to start. Port %d may be in use.\n", port);
        fflush(stdout);
        return 1;
    }
    return 0;
}
