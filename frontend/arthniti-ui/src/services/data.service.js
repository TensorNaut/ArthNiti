import api from "./api";

// Dashboard
export const getDashboardSummary = async (month) => {
    const response = await api.get(`/dashboard/summary?month=${month}`);
    return response.data;
};

export const getCategoryExpense = async (month) => {
    const response = await api.get(`/dashboard/category-expense?month=${month}`);
    return response.data;
};

export const getIncomeVsExpense = async () => {
    const response = await api.get("/dashboard/income-vs-expense");
    return response.data;
};

// Categories
export const getCategories = async () => {
    const response = await api.get("/categories");
    return response.data;
};

// Transactions
export const getTransactions = async () => {
    const response = await api.get("/transactions");
    return response.data;
};

export const createTransaction = async (transactionData) => {
    const response = await api.post("/transactions", transactionData);
    return response.data;
};

export const updateTransaction = async (id, transactionData) => {
    const response = await api.put(`/transactions/${id}`, transactionData);
    return response.data;
};

export const deleteTransaction = async (id) => {
    const response = await api.delete(`/transactions/${id}`);
    return response.data;
};

export const exportTransactionsCSV = async () => {
    const response = await api.get("/transactions/export", {
        responseType: 'blob'
    });
    return response.data;
};

export const importTransactionsCSV = async (csvData) => {
    const response = await api.post("/transactions/import", { csvData });
    return response.data;
};

// Accounts
export const getAccounts = async () => {
    const response = await api.get("/accounts");
    return response.data;
};

export const createAccount = async (accountData) => {
    const response = await api.post("/accounts", accountData);
    return response.data;
};

export const updateAccount = async (id, accountData) => {
    const response = await api.put(`/accounts/${id}`, accountData);
    return response.data;
};

export const deleteAccount = async (id) => {
    const response = await api.delete(`/accounts/${id}`);
    return response.data;
};

// Budgets
export const getBudgets = async () => {
    const response = await api.get("/budgets");
    return response.data;
};

export const getBudgetStatus = async (month) => {
    const response = await api.get(`/budgets/summary?month=${month}`);
    return response.data;
};

export const createBudget = async (budgetData) => {
    const response = await api.post("/budgets", budgetData);
    return response.data;
};

export const deleteBudget = async (id) => {
    const response = await api.delete(`/budgets/${id}`);
    return response.data;
};
