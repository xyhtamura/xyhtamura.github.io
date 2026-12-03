param([string]$Path)
$t=[IO.File]::ReadAllText($Path)
$s=$t.IndexOf('</header>')+9
$e=$t.IndexOf('</body>')
$region=$t.Substring($s,$e-$s)
$cr=($region.ToCharArray() | Where-Object { $_ -eq "`r" }).Count
$n=[Text.Encoding]::UTF8.GetByteCount($region.Replace("`r",''))
"$n / 2048 bytes ($(2048-$n) left), counted with LF line endings"
if ($cr) { "WARNING: this copy has $cr CRLF line endings, which add $cr bytes. Send an LF copy (git show HEAD:<path>, or save as LF)." }
