const errorHandler = (err, req, res, next) => {
  console.error(err);

  if (err.isOperational) {
    return res.status(err.statusCode).json({
      error: err.message,
      details: err.details,
    });
  }

  if (err.code === "P2002") {
    const target = err.meta?.target;

    const fields = Array.isArray(target)
      ? target
      : typeof target === "string"
        ? [target]
        : [];

    let message = "A record with this value already exists";

    if (fields.includes("isbn")) {
      message = "A book with this ISBN already exists";
    } else if (fields.includes("email")) {
      message = "A user with this email already exists";
    }

    return res.status(409).json({
      error: message,
    });
  }

  res.status(500).json({
    error: "Internal server error",
  });
};

export default errorHandler;
