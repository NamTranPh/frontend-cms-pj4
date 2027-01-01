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

test('refund errors use the central Vietnamese catalog', () => {
  const expired = getErrorPresentation(new ApiError(400, 'refund_window_expired', 'Refund window expired.'));
  const duplicate = getErrorPresentation(new ApiError(409, 'refund_already_requested', 'Refund already requested.'));
  assert.match(expired.message, /24 giờ/);
  assert.match(duplicate.message, /đã có yêu cầu hoàn tiền/);
});

test('notification operations use shared ownership and system error messages', () => {
  assert.equal(
    getErrorPresentation(new ApiError(404, 'resource_not_found', 'Resource not found.')).message,
    'Không tìm thấy dữ liệu.',
  );
  assert.equal(
    getErrorPresentation(new ApiError(403, 'access_denied', 'Access denied.')).message,
    'Bạn không có quyền thực hiện thao tác này.',
  );
  assert.equal(
    getErrorPresentation(new ApiError(500, 'internal_server_error', 'Internal server error.')).message,
    'Hệ thống đang gặp lỗi. Vui lòng thử lại sau.',
  );
});

test('validation constraints retain their numeric limit', () => {
  const result = getErrorPresentation(new ApiError(400, 'validation_failed', 'Validation failed.', { title: 'Size must be between 2 and 100' }));
  assert.equal(result.fields.title, 'Độ dài phải từ 2 đến 100 ký tự.');
});
