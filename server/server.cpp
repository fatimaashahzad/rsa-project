#include "httplib.h"
#include "../core/rsa.h"
#include <string>
#include <cstdio>

int main() {
    httplib::Server svr;

    svr.Get("/api/ping", [](const httplib::Request&, httplib::Response& res) {
        uint64 r = mod_exp(1819, 13, 2537);
        res.set_content("{\"ok\":true,\"test\":" + std::to_string(r) + "}", "application/json");
    });

    const int port = 8765;
    printf("Starting server on http://localhost:%d ...\n", port);
    fflush(stdout);

    if (!svr.listen("127.0.0.1", port)) {
        printf("FAILED to start. Port %d may be in use.\n", port);
        fflush(stdout);
        return 1;
    }
    return 0;
}
