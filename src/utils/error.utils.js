const formatJoiError = (joiError) => {
  const errors = {};
  if (!joiError || !Array.isArray(joiError.details)) {
    return {
      message: joiError.message || "Validation error",
      errors: {},
    };
  }

  joiError.details.forEach((detail) => {
    const field = detail.path[detail.path.length - 1] ?? "body";
    const message = formatMessage(detail);

    if (!errors[field]) {
      errors[field] = [];
    }

    errors[field].push(message);
  });

  const fields = Object.keys(errors);
  const firstField = fields[0];
  const firstMessage = errors[firstField][0];

  let message = firstMessage;
  if (fields.length > 1) {
    message += ` (and ${fields.length - 1} more error${
      fields.length - 1 > 1 ? "s" : ""
    })`;
  }

  return {
    message,
    errors,
  };
};

function formatMessage(detail) {
  const field = detail.path[detail.path.length - 1];
  const fullPath = detail.path.join(".");

  if (detail.context?.message) {
    return detail.context.message;
  }

  switch (detail.type) {
    case "any.required":
      return `The ${field} field is required.`;
    case "string.empty":
      return `The ${field} field is required.`;
    case "string.email":
      return `The ${field} must be a valid email address.`;
    case "string.min":
      return `The ${field} must be at least ${detail.context.limit} characters.`;
    case "string.max":
      return `The ${field} must not exceed ${detail.context.limit} characters.`;
    case "string.pattern.base":
      return `The ${field} format is invalid.`;
    case "string.base":
      return `The ${field} must be a string.`;
    case "number.base":
      return `The ${field} must be a number.`;
    case "number.min":
      return `The ${field} must be at least ${detail.context.limit}.`;
    case "number.max":
      return `The ${field} must not be greater than ${detail.context.limit}.`;
    case "any.only":
      return `The ${field} must be one of: ${detail.context.valids.join(
        ", "
      )}.`;
    case "date.base":
      return `The ${field} must be a valid date.`;
    case "boolean.base":
      return `The ${field} must be true or false.`;
    case "any.custom":
      return detail.context.message || `Invalid value for ${field}.`;
    case "any.unknown":
      return `The ${field} field is not allowed.`;
    default:
      return detail.message.replaceAll(`"${fullPath}"`, field);
  }
}

module.exports = {
  formatJoiError,
};
