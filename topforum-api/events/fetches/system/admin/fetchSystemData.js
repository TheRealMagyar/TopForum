const fetchSystemData = async () => {
  try {
    const response = await fetch("/api/admin/getSystemData", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to fetch system data");
    }

    setSystemData(data);
    setLoading(false);
  } catch (err) {
    setError(err.message);
    setLoading(false);
  }
};
