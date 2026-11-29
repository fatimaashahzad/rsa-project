
#include "rsa.h"
#include <iostream>

#include <cctype>
using namespace std;

// B1
uint64 mul_mod(uint64 a, uint64 b, uint64 m)
{
    //(a*b) mod m
    if (m == 0)
        throw invalid_argument("invalid modulus");
    //\[(a\times b)\bmod m=((a\bmod m)\times(b\bmod m))\bmod\]
    a = a % m;
    b = b % m;

    uint64 result = 0;

    while (b > 0)
    {
        if (b % 2 == 1)//odd
            result = (result + a) % m;//56

        a = (a + a) % m;//a=14, 28,56//a=112
        b = b / 2;//b=4,b=2,0
    }

    return result;
}

// B1
uint64 mod_exp(uint64 a, uint64 b, uint64 m)
{
    //a^b mod m
    if (m == 0)
        throw invalid_argument("invalid modulus");
    uint64 x = 1 % m;
    uint64 power = a % m;

    while (b > 0)
    {
        //if b is 1 multiply x by power take mod m then power square
        //if b is 0 only power square
        if (b % 2 == 1)//binary 1
            x = mul_mod(x, power, m);

        power = mul_mod(power, power, m);
        b = b / 2;
    }

    return x;
}

// B2
uint64 gcd(uint64 a, uint64 b)
{
    //gcd(a,b)
    // a=252   //a=198
    //b=198    //b=54

    while (b != 0)
    {
        //temp=198
        uint64 temp = b;
        b = a % b;//b=54
        a = temp;//a=198
    }

    return a;
}

// B3
long long extended_gcd(long long a, long long b, long long& s, long long& t)
{
    //gcd(a,b)
    vector<long long> quotients;

    long long r0 = a;
    long long r1 = b;

    while (r1 != 0)
    {
        quotients.push_back(r0 / r1);//1,3,1,2

        long long temp = r1;
        r1 = r0 % r1;
        r0 = temp;
    }

    long long x = 1;
    long long y = 0;

    for (int i = (int)quotients.size() - 1; i >= 0; i--)
    {
        long long q = quotients[i];//q=1,3,1

        long long temp = x; //temp=1,0.temp=1,-1
        x = y;//x=0,1,-1,4
        y = temp - q * y;//1,-1,4,-5
    }

    s = x;
    t = y;

    return r0;
}

// B4
uint64 mod_inverse(uint64 a, uint64 m)
{
    //inverse of a modulo m
    long long s, t;
    if (m == 0)
        throw invalid_argument("invalid modulus");

    long long g = extended_gcd((long long)a, (long long)m, s, t);

    if (g != 1)
        throw invalid_argument("no inverse");

    long long r = s % (long long)m;//%m bcz range is (0- m-1)

    if (r < 0)
        r += (long long)m;

    return (uint64)r;
}

// B5
bool is_prime(uint64 n)
{
    if (n < 2)
        return false;
    //d^2<= n
    //"Keep checking possible divisors 
    // while d is not greater than the square root of n.

    for (uint64 d = 2; d <= n / d; d++)
    {
        if (n % d == 0)
            return false;
    }

    return true;
}

// B6
void generate_keys(uint64 p, uint64 q, uint64 e,
    uint64& n, uint64& d)
{
    //p,q must be prime
    //e relatively prime to phi
    // n=pq
    // //phi =(p-1)(q-1)
    //d =modular inverse of e ,phi
    if (!is_prime(p) || !is_prime(q))
        throw invalid_argument("p and q must be prime");

    if (p == q)
        throw invalid_argument("p and q must be different");

    uint64 phi = (p - 1) * (q - 1);

    if (e <= 1 || e >= phi || gcd(e, phi) != 1)
        throw invalid_argument("invalid e");

    n = p * q;
    d = mod_inverse(e, phi);
}

// B7
uint64 encrypt(uint64 M, uint64 n, uint64 e)
{
    //C=M^e mod n
    if (M >= n)
        throw invalid_argument("message too large");

    return mod_exp(M, e, n);
}


uint64 decrypt(uint64 C, uint64 n, uint64 d)
{
    //M=C^d mod n
    if (C >= n)
        throw invalid_argument("ciphertext too large");

    return mod_exp(C, d, n);
}
//B8

// B8
//stop st|op s|top Sto|p
int block_size(uint64 n)
{
    //n=2567
    // 1 block =1 letter 
    // 1 block =2 letter 2525 ZZ
    // 1 block =3 letter zzz 252525 
    //n=pq
    uint64 z = 25;

    int k = 1;//number of letters in each block

    if (n <= 25)
        throw invalid_argument("n is too small");

    while (k < 9)
    {
        //252567
        //z=25
        //z=2500
        //2525 zz
        uint64 next = z * 100 + 25;//252525
        //next=2525
        if (next >= n)
            break;

        z = next;//2525
        k++;//k=2
    }

    return k;
}


// B8
string encrypt_text(const string& text, uint64 n, uint64 e)
{
    int k = block_size(n);

   string clean = "";//clean me sirf alphabets 

    for (int i = 0; i < text.length(); i++)
    {
        unsigned char c = text[i];//stop!

        if (isalpha(c))
            clean += (char)toupper(c);
    }

    while (clean.length() % k != 0)//ABC to make block complete we add x AB | CX
        clean += 'X';

    string result = "";

    int width = to_string(n).length();//if 981 we have 0981

    for (int i = 0; i < clean.length(); i += k)
    {
        uint64 M = 0;

        for (int j = 0; j < k; j++)
        {
            M = M * 100 + (clean[i + j] - 'A');
        }

        uint64 C = encrypt(M, n, e);

        string block = to_string(C);

        while (block.length() < width)
            block = "0" + block;

        if (result != "")
            result += " ";//st OP

        result += block;
    }

    return result;
}


// B8
string decrypt_text(const string& blocks, uint64 n, uint64 d)
{
    int k = block_size(n);

   string result = "";
    uint64 num = 0;

    for (int i = 0; i <= blocks.length(); i++)
    {
        //0981 0461
        if (i == blocks.length() || blocks[i] == ' ')
        {
            uint64 M = decrypt(num, n, d);

            //It creates a string containing k copies of the letter 'A'
            string block(k, 'A');//block :AA

            for (int j = k - 1; j >= 0; j--)
            {
                uint64 value = M % 100;

                if (value > 25)
                    throw invalid_argument("wrong key");

                block[j] = (char)('A' + value);

                M = M / 100;
            }

            if (M != 0)
                throw invalid_argument("wrong key");

            result += block;
            num = 0;
        }
        else
        {
            if (!isdigit((unsigned char)blocks[i]))
                throw invalid_argument("invalid ciphertext");

            num = num * 10 + (blocks[i] - '0');
        }
    }

    return result;
}
