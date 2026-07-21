/**
 * @file utils/asyncWrapper.js
 * @description Higher-order function to wrap async route handlers and eliminate try/catch boilerplate.
 *
 * Instead of wrapping every async controller in a try/catch block, we use this
 * utility to catch any rejected promise and forward it to Express's next() function,
 * where the global error handler will process it.
 *
 * Without asyncWrapper:
 *   const getUser = async (req, res, next) => {
 *     try {
 *       const user = await User.findById(req.params.id);
 *       res.json(user);
 *     } catch (err) {
 *       next(err);
 *     }
 *   };
 *
 * With asyncWrapper:
 *   const getUser = asyncWrapper(async (req, res, next) => {
 *     const user = await User.findById(req.params.id);
 *     res.json(user);
 *   });
 *
 * @param {Function} fn - An async Express route handler function
 * @returns {Function} - A new function that catches errors and passes them to next()
 */
const asyncWrapper = (fn) => {
  return (req, res, next) => {
    // Execute the async function and catch any promise rejection
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = asyncWrapper;
