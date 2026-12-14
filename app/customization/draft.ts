// Build a local MIME draft. Encode in multiples of 57 bytes for 76-column lines.
export async function draft(to: string, message: string, files: File[]) {
  const boundary = "fy-" + crypto.randomUUID();
  const parts: BlobPart[] = [
    "X-Unsent: 1\r\nTo: " +
      to +
      '\r\nSubject: Custom artwork enquiry\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="' +
      boundary +
      '"\r\n\r\n',
  ];
  async function add(file: Blob, header: string) {
    parts.push(
      "--" +
        boundary +
        "\r\n" +
        header +
        "\r\nContent-Transfer-Encoding: base64\r\n\r\n",
    );
    const chunk = 57 * 512;
    for (let start = 0; start < file.size; start += chunk) {
      const bytes = new Uint8Array(
        await file.slice(start, start + chunk).arrayBuffer(),
      );
      parts.push(
        btoa(String.fromCharCode(...bytes)).replace(/.{1,76}/g, "$&\r\n"),
      );
    }
  }
  await add(new Blob([message]), "Content-Type: text/plain; charset=UTF-8");
  for (const file of files) {
    const name = encodeURIComponent(file.name).replace(/'/g, "%27");
    await add(
      file,
      "Content-Type: application/octet-stream\r\nContent-Disposition: attachment; filename*=UTF-8''" +
        name,
    );
  }
  parts.push("--" + boundary + "--\r\n");
  return new Blob(parts, { type: "message/rfc822" });
}
