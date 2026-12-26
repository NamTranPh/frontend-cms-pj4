import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError } from '../src/api/ApiError.ts';
import { getErrorPresentation } from '../src/api/errorMessages.ts';

test('validation errors stay on their fields', () => {
  const result = getErrorPresentation(new ApiError(400, 'validation_failed', 'Validation failed.', { email: 'Invalid email.' }));
  assert.equal(result.fields.email, 'Email không hợp lệ.');
  assert.equal(result.message, null);
});

test('email conflict belongs to email field', () => {
  const result = getErrorPresentation(new ApiError(409, 'email_already_exists', 'Email already exists.'));
  assert.equal(result.fields.email, 'Email đã tồn tại.');
  assert.equal(result.message, null);
});

test('unknown code uses safe Vietnamese message', () => {
  const result = getErrorPresentation(new ApiError(500, 'future_code', 'Internal details'));
  assert.equal(result.message, 'Có lỗi xảy ra. Vui lòng thử lại.');
});

test('network failure has a useful Vietnamese message', () => {
  const result = getErrorPresentation(new ApiError(0, 'network_error', null));
  assert.equal(result.message, 'Không thể kết nối máy chủ. Vui lòng kiểm tra mạng và thử lại.');
});

test('validation constraints retain their numeric limit', () => {
  const result = getErrorPresentation(new ApiError(400, 'validation_failed', 'Validation failed.', { title: 'Size must be between 2 and 100' }));
  assert.equal(result.fields.title, 'Độ dài phải từ 2 đến 100 ký tự.');
});
