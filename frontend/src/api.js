async function request(path, method, body) {
    const response = await fetch(path, {
        method: method,
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed");
    }

    return data;
}

export function login(email, password) {
    return request("/api/login", "POST", { email, password });
}

export function logout() {
    return request("/api/logout", "POST");
}

export function getAccounts() {
    return request("/api/accounts", "GET");
}

export function getAccount(id) {
    return request("/api/accounts/" + id, "GET");
}

export function getTransactions(id) {
    return request("/api/accounts/" + id + "/transactions", "GET");
}

export function searchTransactions(q) {
    return request("/api/transactions/search?q=" + encodeURIComponent(q), "GET");
}

export function transferInternal(fromAccountId, toAccountId, amount) {
    return request("/api/transfer/internal", "POST", { fromAccountId, toAccountId, amount });
}

export function transferExternal(fromAccountId, recipientAccountNumber, amount) {
    return request("/api/transfer/external", "POST", { fromAccountId, recipientAccountNumber, amount });
}
